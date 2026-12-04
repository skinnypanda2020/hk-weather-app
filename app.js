// Hong Kong weather from Open-Meteo (free, no API key).
const URL = "https://api.open-meteo.com/v1/forecast?latitude=22.302&longitude=114.174" +
  "&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m" +
  "&hourly=temperature_2m,weather_code,precipitation_probability&forecast_hours=24&timezone=Asia%2FHong_Kong";

// Default display: Hong Kong Observatory reading, 4 Dec 2026, 8:02 PM HKT.
const DEFAULT = { temp: 24, cond: "Mainly cloudy, a few rain patches", icon: "☁️", hum: 78, wind: "E, moderate–fresh", time: "HKO reading, 4 Dec 2026 8:02 PM HKT" };

const CODES = {0:["Clear","☀️"],1:["Mainly clear","🌤️"],2:["Partly cloudy","⛅"],3:["Overcast","☁️"],45:["Fog","🌫️"],48:["Fog","🌫️"],
  51:["Light drizzle","🌦️"],53:["Drizzle","🌦️"],55:["Heavy drizzle","🌧️"],61:["Light rain","🌦️"],63:["Rain","🌧️"],65:["Heavy rain","🌧️"],
  80:["Showers","🌦️"],81:["Showers","🌧️"],82:["Violent showers","⛈️"],95:["Thunderstorm","⛈️"],96:["Thunderstorm, hail","⛈️"],99:["Thunderstorm, hail","⛈️"]};
const code = c => CODES[c] || ["—","🌡️"];
const dir = d => ["N","NE","E","SE","S","SW","W","NW"][Math.round(d/45)%8];
const $ = id => document.getElementById(id);

function showDefault(){
  $("temp").textContent = DEFAULT.temp + "°";
  $("cond").textContent = DEFAULT.cond;
  $("icon").textContent = DEFAULT.icon;
  $("hum").textContent = DEFAULT.hum + "%";
  $("wind").textContent = DEFAULT.wind;
  $("updated").textContent = DEFAULT.time;
}

async function load(){
  showDefault();
  try{
    const r = await fetch(URL); if(!r.ok) throw new Error(r.status);
    const d = await r.json(), c = d.current, [label, emoji] = code(c.weather_code);
    $("temp").textContent = Math.round(c.temperature_2m) + "°";
    $("feels").textContent = Math.round(c.apparent_temperature) + "°";
    $("cond").textContent = label;
    $("icon").textContent = emoji;
    $("hum").textContent = c.relative_humidity_2m + "%";
    $("wind").textContent = `${dir(c.wind_direction_10m)} ${Math.round(c.wind_speed_10m)} km/h`;
    $("updated").textContent = "Updated " + c.time.slice(11) + " HKT";
    const h = d.hourly;
    $("hourly").innerHTML = h.time.map((t,i)=>`<div class="hour"><div>${t.slice(11,13)}:00</div>
      <div class="e">${code(h.weather_code[i])[1]}</div><div>${Math.round(h.temperature_2m[i])}°</div>
      <div class="p">💧${h.precipitation_probability[i] ?? 0}%</div></div>`).join("");
    $("status").textContent = "";
  }catch(e){
    $("status").textContent = "Couldn't reach the live feed, so this shows the last saved reading.";
  }
}
load();
setInterval(load, 15*60*1000);
