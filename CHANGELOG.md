# Changelog

## 1.5.1

Reduce the size of embedded WebP images and load the coastal animation assets only when needed. All themes remain available offline.

## 1.5.0

- Choose animated themes in a four-tile gallery with category filters, separate from standard layouts. Existing dashboard settings are preserved.
- Add Kridtkysten (Chalk Coast) with seasonal scenery, wind-driven waves and a rotating beacon. ThemePulse controls motion up to 60 FPS.

## 1.4.1

- Use uniform forecast backgrounds by default. Turn on weather-based tints in the editor or with `weather_tint: true` to restore the previous colours.

## 1.4.0

- Add ten Light themes with cached scenery, live weather and moving details.
- Reuse fixed star, sky, wave and terrain calculations in the original animated themes without changing motion settings.

## 1.3.3

- Reuse fixed wave projection terms and stable raindrop gradients while preserving motion and resolution.

## 1.3.2

- Limit wave updates to water columns and skip hidden rain rings and stars behind terrain. Preserve scene resolution and animation timing.

## 1.3.1

- Skip wave shading outside the visible shoreline while preserving scene resolution and timing.

## 1.3.0

- Pace live scenes at their native rate or a lower local ThemePulse limit. Stop drawing when hidden.

## 1.2.1

- Check for private files and generated output in CI. Publish the browser-tested bundle without rebuilding it.

## 1.2.0

- Weather strips now offers 34 animated themes for five- and seven-day forecasts. Existing themes and the default Curve view are unchanged.
- Explore four new coastal and lakeside landscapes, ten seasonal nature scenes, five retro scenes and five scenes in shades of blue. Look for steam from the locomotive, the sweeping lighthouse beam and shooting stars above the observatory.
- The 20 seasonal scenes follow the month in the Home Assistant time zone. Foliage, flowers and fields change through the year. Wind, rain, snow and other conditions follow the active weather provider, including after a switch to the backup.
- All images are bundled with the dashboard module. Only the active landscape and season are decoded. The new scenes support independent animation and forecast scaling, pause when hidden and respect reduced motion.

## 1.1.0

- Mix any of ten animated themes with five compact views in Weather strips. All 50 combinations support five or seven days.
- Weather strips now defaults to Curve with Northern lights. Select Classic to keep the previous design, or Full size for animated daily panels.
- Adjust the top animation and forecast independently in Design and size. Scenes follow local daylight and weather, pause off screen and respect reduced motion.

## 1.0.1

- Set the top, right, bottom and left margins independently with live sliders from 0 to 64 px in the dashboard editor.
- Reset all four margins together. Existing cards keep their spacing by default.

## 1.0.0

- WeatherPulse brings current conditions and a five- or seven-day forecast to one Home Assistant dashboard card.
- Choose a primary weather provider, a backup and an optional outdoor temperature sensor. The card switches back when the primary source recovers.
- Start with five days in Weather strips (Vejrstriber, layout 2). Choose any of the ten layouts in the editor and tap a day for more detail.
- Animate weather icons and skies, or disable motion. The card respects reduced motion preferences.
- Adjust size, spacing, colours and opacity in the Danish or English editor.
