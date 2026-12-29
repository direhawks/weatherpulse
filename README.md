# WeatherPulse

An animated Home Assistant dashboard card for current conditions and a five- or seven-day forecast. Choose from ten layouts and tap any day for details.

![WeatherPulse with simulated weather data](assets/preview.png)

## Installation

In HACS, add `direhawks/weatherpulse` as a custom **Dashboard** repository. Install WeatherPulse, refresh Home Assistant and add the card in the dashboard editor.

For a manual installation, copy [weatherpulse-card.js](https://github.com/direhawks/weatherpulse/releases/latest/download/weatherpulse-card.js) to `/config/www/` and register `/local/weatherpulse-card.js` as a JavaScript module.

## Configuration

Select your main weather entity. A second weather entity and a local temperature sensor are optional. The editor offers Danish and English labels, layout and size controls, colours, opacity, display options and animation settings.

Under **Design and size**, choose **Animated themes** to browse the gallery or **Standard layouts** for classic designs. The forecast view is independent of the theme. Cards without a view now use **Curve** with **Northern lights** by default. Choose **Classic** for the original Weather strips.

- Use any compact view (`curve`, `mini`, `side`, `glass`, `rows`) or `full` with any theme.
- Choose from 45 animated themes. The 21 seasonal scenes follow the month in the Home Assistant time zone. The active weather provider controls rain and snow. Images are bundled with the card.
- Scale **Top animation** (70–150%) and **Forecast** (75–140%) separately. Both start at 100%.

| Theme group | `strip_theme` values |
|---|---|
| Original | `coast`, `paper`, `city`, `pixel`, `fjord`, `sakura`, `reef`, `savanna`, `rail`, `orbit` |
| Light (cached scenery) | `islets`, `tuscany`, `gondola`, `kyoto`, `polder`, `stargazer`, `skyline`, `ember`, `mesa`, `lanterns` |
| Landscapes | `dunes`, `autumn`, `lofoten`, `faroe` |
| Seasonal coast | `kridtkysten` (ThemePulse controls motion from 10 to 60 FPS) |
| Seasonal nature | `orchard`, `boathouse`, `windmill`, `bridge`, `cliffs`, `church`, `pond`, `beeches`, `harbour`, `oak` |
| Seasonal retro | `diner`, `steam`, `camper`, `tram`, `pier` |
| Seasonal blues | `lighthouse`, `cabin`, `glacier`, `waterfall`, `observatory` |

Open **Outer margins** to set extra space above, to the right, below or to the left of the card. The four sliders (`margin_top`, `margin_right`, `margin_bottom`, `margin_left`) default to 0 and accept 0–64 px.

```yaml
type: custom:weatherpulse-card
entity: weather.home
fallback_entity: weather.backup
temperature_entity: sensor.outdoor_temperature
days: 5
layout: 2
strip_view: curve
strip_theme: fjord
scene_scale: 100
forecast_scale: 100
weather_tint: false  # Enable weather-based accents in Mini, Side, Classic and layout 6
```

- The card switches to the backup if the primary is missing, unknown or unavailable, or if only the backup has a usable forecast. It switches back when the primary recovers.
- The outdoor sensor overrides the current temperature. The active weather provider supplies the reading if the sensor is unavailable.
- The forecast uses the days the provider supplies. For interval-only sources, the card groups available intervals by local date, shows their temperature range, total reported precipitation and highest interval probability, and uses the icon closest to noon. Partial days can cover just a few hours.
- WeatherPulse uses the Home Assistant weather entities you already have. No separate key or external artwork is required.
