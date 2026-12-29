"""Run after node scripts/build.mjs. Use --shot to refresh the public preview."""

import argparse
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]
MODULE = ROOT / "dist/weatherpulse-card.js"
SEASONAL_THEMES = (
    "orchard", "boathouse", "windmill", "bridge", "cliffs", "church", "pond", "beeches", "harbour", "oak",
    "diner", "steam", "camper", "tram", "pier",
    "lighthouse", "cabin", "glacier", "waterfall", "observatory",
)
PHOTO_THEMES = ("dunes", "autumn", "lofoten", "faroe", *SEASONAL_THEMES)
THEMES = ("coast", "paper", "city", "pixel", "fjord", "sakura", "reef", "savanna", "rail", "orbit",
          "islets", "tuscany", "gondola", "kyoto", "polder", "stargazer", "skyline", "ember", "mesa", "lanterns",
          "kridtkysten", *PHOTO_THEMES)
COMPACT = ("curve", "mini", "side", "glass", "rows")

# No dashboard or network access. The card and editor consume the same states.
FIXTURE = """
() => {
  const forecast = [
    ["partlycloudy", 16, 8, 0.3, 25], ["sunny", 19, 9, 0, 5],
    ["rainy", 14, 8, 4.8, 85], ["lightning-rainy", 12, 6, 8.2, 95],
    ["partlycloudy", 17, 7, 0, 15], ["cloudy", 16, 8, 0.7, 45],
    ["windy", 13, 6, 0, 10]
  ].map(([condition, temperature, templow, precipitation, precipitation_probability], i) => ({
    datetime: new Date(Date.UTC(2026, 9, 12+i, 12)).toISOString(),
    condition, temperature, templow, precipitation, precipitation_probability,
    wind_speed: 11+i, wind_bearing: 225, humidity: 68+i
  }));
  const weather = (friendly_name, state, temperature) => ({
    state, attributes: {
      friendly_name, temperature, temperature_unit: "°C", forecast,
      precipitation_unit: "mm", wind_speed: 12, wind_speed_unit: "km/h", wind_bearing: 225
    }
  });
  window.fixture = {
    language: "en", config: {time_zone: "Europe/Copenhagen"},
    states: {
      "weather.example": weather("North Bay", "partlycloudy", 13),
      "weather.backup": weather("Harbour", "rainy", 12),
      "sensor.outdoor": {state: "15", attributes: {unit_of_measurement: "°C"}}
    }
  };
  window.settings = {
    type: "custom:weatherpulse-card", entity: "weather.example",
    fallback_entity: "weather.backup", temperature_entity: "sensor.outdoor"
  };
  const card = document.createElement("weatherpulse-card");
  document.querySelector("main").append(card);
  card.setConfig(settings);
  card.hass = fixture;
}
"""


def check_layouts(page, card):
    for width in (320, 470, 680):
        for days in (5, 7):
            for layout in range(1, 11):
                info = card.evaluate("""
                  async (card, [width, days, layout]) => {
                    card.parentElement.style.width = width + "px";
                    card.setConfig({...settings, days, layout, strip_view: "classic"});
                    // Allow container sizing and ResizeObserver callbacks to settle.
                    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
                    const root = card.shadowRoot;
                    const rect = root.querySelector("ha-card").getBoundingClientRect();
                    const buttons = [...root.querySelectorAll("[data-day]")];
                    const outside = buttons.filter(button => {
                      const b = button.getBoundingClientRect();
                      return !button.matches("button") || b.width <= 0 || b.height <= 0 ||
                        b.left < rect.left-1 || b.right > rect.right+1;
                    });
                    return {
                      width: rect.width, height: rect.height, count: buttons.length,
                      distinct: new Set(buttons.map(b => b.dataset.day)).size,
                      outside: outside.length, forecast: !!root.querySelector(".forecast.l" + layout)
                    };
                  }
                """, [width, days, layout])
                case = (width, days, layout, info)
                assert 0 < info["width"] <= width + 1 and info["height"] > 0, case
                assert info["forecast"] and info["count"] == info["distinct"] == days, case
                assert info["outside"] == 0, case
    card.evaluate('card => card.setConfig({...settings, strip_view: "classic"})')
    card.locator("button[data-day]").nth(2).click()
    expect(card.locator(".detail")).to_be_visible()


def check_sources(card):
    provider = card.locator("header .provider")
    expect(provider).to_have_text("North Bay")
    for state, name in (("unavailable", "Harbour"), ("partlycloudy", "North Bay")):
        card.evaluate("""
          (card, state) => {
            const primary = {...fixture.states[settings.entity], state};
            card.hass = {...fixture, states: {...fixture.states, [settings.entity]: primary}};
          }
        """, state)
        expect(provider).to_contain_text(name)
        expect(card.locator("header .current b")).to_have_text("15°C")
        expect(card.locator("[data-day]")).to_have_count(5)


def moving(card):
    return card.locator("ha-card").evaluate("""
      el => el.getAnimations({subtree:true}).some(a =>
        a.animationName?.startsWith("wp-") && a.playState === "running")
    """)


def scene_changes(card):
    return card.locator("canvas.live-hero").evaluate("""
      async canvas => {
        const sample = document.createElement("canvas").getContext("2d");
        const frame = () => {
          sample.drawImage(canvas, 0, 0, 300, 150);
          return sample.canvas.toDataURL();
        };
        const next = () => new Promise(resolve => requestAnimationFrame(resolve));
        await next();
        const before = frame();
        for (let i = 0; i < 10; i++) await next();
        return before !== frame();
      }
    """)


def check_motion(page, card):
    conditions = [
        "clear-night", "cloudy", "fog", "hail", "lightning", "lightning-rainy",
        "partlycloudy", "pouring", "rainy", "snowy", "snowy-rainy",
        "sunny", "windy", "windy-variant", "exceptional"
    ]
    for condition in conditions:
        result = card.evaluate("""
          (card, state) => {
            const primary = {...fixture.states[settings.entity], state};
            const before = card.shadowRoot.querySelector(".forecast .wp-icon");
            card.hass = {...fixture, states: {...fixture.states, [settings.entity]: primary}};
            const root = card.shadowRoot;
            const icon = root.querySelector("header .wp-icon");
            return {
              animated: icon.getAnimations({subtree:true}).some(a => a.playState === "running"),
              sky: !!root.querySelector(".wp-sky"),
              forecastUndisturbed: before === root.querySelector(".forecast .wp-icon")
            };
          }
        """, condition)
        assert all(result.values()), (condition, result)
    card.evaluate("card => card.hass = fixture")
    assert moving(card)
    page.emulate_media(reduced_motion="reduce")
    assert not moving(card)
    page.emulate_media(reduced_motion="no-preference")
    assert moving(card)


def check_photo_updates(page, card):
    page.emulate_media(reduced_motion="reduce")
    hero = card.locator("canvas.live-hero")
    # Switch before the first image decodes. Late arrivals must not replace the selection.
    card.evaluate("""(card, themes) => {
        for (const strip_theme of themes) card.setConfig({...settings, strip_theme});
    }""", PHOTO_THEMES)
    expect(hero).to_have_attribute("data-photo", PHOTO_THEMES[-1])
    assert not scene_changes(card)
    expect(hero).to_have_attribute("data-photo", PHOTO_THEMES[-1])

    photos = set()
    for theme in PHOTO_THEMES:
        card.evaluate("(card, strip_theme) => card.setConfig({...settings, strip_theme})", theme)
        expect(hero).to_have_attribute("data-photo", theme)
        # With motion paused, changes to the sky or precipitation must still repaint.
        frames = card.evaluate("""card => {
            const sample = document.createElement("canvas");
            sample.width = 64;
            sample.height = 24;
            const ctx = sample.getContext("2d");
            function frame(state, night = false) {
                const primary = {...fixture.states[settings.entity], state};
                const sun = {state: night ? "below_horizon" : "above_horizon",
                             attributes: {elevation: night ? -24 : 34}};
                card.hass = {...fixture, states: {...fixture.states, "sun.sun": sun, [settings.entity]: primary}};
                const root = card.shadowRoot;
                ctx.drawImage(root.querySelector("canvas.live-hero"), 0, 0, sample.width, sample.height);
                return sample.toDataURL();
            }
            return [frame("partlycloudy"), frame("partlycloudy", true), frame("snowy"), frame("unavailable")];
        }""")
        assert len(set(frames)) == 4, theme
        photos.add(frames[0])
        expect(card.locator("header .provider")).to_contain_text("Harbour")
        expect(card.locator("header strong")).to_have_text("Rain")
        card.evaluate("card => card.hass = fixture")
        expect(card.locator("header .provider")).to_have_text("North Bay")
        expect(hero).to_have_attribute("data-photo", theme)
    assert len(photos) == len(PHOTO_THEMES)
    # Check that a narrow shoreline still animates after switching scenes.
    card.evaluate("""card => {
      card.setConfig({...settings, strip_theme:"cliffs", strip_view:"mini", days:5,
        scene_scale:82, forecast_scale:75, scale_y:132});
      const primary = {...fixture.states[settings.entity], state:"pouring"};
      card.hass = {...fixture, states:{...fixture.states, [settings.entity]:primary}};
    }""")
    expect(hero).to_have_attribute("data-photo", "cliffs")
    expect(hero).to_have_attribute("width", "1296")
    expect(hero).to_have_attribute("height", "432")
    expect(card.locator("button[data-day]")).to_have_count(5)
    page.emulate_media(reduced_motion="no-preference")
    assert scene_changes(card)
    card.evaluate("""el => {
      el.pulseFrameClock = {rate:0};
      el.dispatchEvent(new Event('pulse-clock-change'));
    }""")
    assert not scene_changes(card)
    card.evaluate("""el => {
      delete el.pulseFrameClock;
      el.dispatchEvent(new Event('pulse-clock-change'));
    }""")
    assert scene_changes(card)
    card.evaluate("card => card.hass = fixture")
    card.evaluate("(card, strip_theme) => card.setConfig({...settings, strip_theme, animations: false})",
                  PHOTO_THEMES[-1])
    assert not scene_changes(card)
    card.evaluate("card => card.setConfig(settings)")
    expect(card.locator("canvas[data-photo], canvas[data-month]")).to_have_count(0)


def check_seasons(page, card):
    # Keep weather and time of day fixed. Test each seasonal image offline and
    # all twelve months for one landscape per series without animation noise.
    page.emulate_media(reduced_motion="reduce")
    hero = card.locator("canvas.live-hero")
    for theme in SEASONAL_THEMES:
        frames = set()
        months = range(1, 13) if theme in ("orchard", "diner", "lighthouse") else (1, 4, 7, 10)
        for month in months:
            page.clock.set_fixed_time(f"2026-{month:02}-15T11:00:00Z")
            card.evaluate("(card, strip_theme) => card.setConfig({...settings, strip_theme})", theme)
            expect(hero).to_have_attribute("data-photo", theme)
            expect(hero).to_have_attribute("data-month", str(month))
            frames.add(hero.evaluate("""canvas => {
                const sample = document.createElement("canvas");
                sample.width = 64;
                sample.height = 24;
                sample.getContext("2d").drawImage(canvas, 0, 0, 64, 24);
                return sample.toDataURL();
            }"""))
        assert len(frames) == len(months), theme

    # One UTC instant, two home time zones. Midnight in Denmark in summer
    # time must update a visible card without a new weather state.
    page.clock.set_fixed_time("2026-03-31T21:59:30Z")
    card.evaluate('card => card.setConfig({...settings, strip_theme: "orchard"})')
    card.scroll_into_view_if_needed()
    expect(hero).to_have_attribute("data-month", "3")
    page.emulate_media(reduced_motion="no-preference")
    assert scene_changes(card)
    page.clock.set_fixed_time("2026-03-31T22:00:30Z")
    expect(hero).to_have_attribute("data-month", "4")
    page.evaluate("""() => {
        const other = document.createElement("weatherpulse-card");
        document.querySelector("main").append(other);
        other.setConfig({...settings, strip_theme: "boathouse", animations: false});
        other.hass = {...fixture, config: {time_zone: "UTC"}};
    }""")
    other = page.locator("weatherpulse-card").last
    second = other.locator("canvas.live-hero")
    expect(second).to_have_attribute("data-month", "3")
    assert not scene_changes(other)
    other.evaluate("c => c.hass = fixture")
    expect(second).to_have_attribute("data-month", "4")
    expect(second).to_have_attribute("data-photo", "boathouse")
    other.evaluate("c => c.remove()")
    expect(hero).to_have_attribute("data-photo", "orchard")
    assert scene_changes(card)


def check_live_themes(page, card):
    # Each combination must paint a complete first frame even with motion disabled.
    page.emulate_media(reduced_motion="reduce")
    for theme in THEMES:
        if theme in PHOTO_THEMES or theme == "kridtkysten":
            card.evaluate("(card, strip_theme) => card.setConfig({...settings, strip_theme})", theme)
            expect(card.locator("canvas.live-hero")).to_have_attribute("data-photo", theme)
        # Reuse the column width across views to avoid unnecessary resize passes.
        for days, width in ((7, 320), (5, 470)):
            for view in (*COMPACT, "full"):
                info = card.evaluate("""
                  async (card, [strip_theme, strip_view, days, width]) => {
                    card.parentElement.style.width = width + "px";
                    card.setConfig({...settings, strip_theme, strip_view, days});
                    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
                    const root = card.shadowRoot;
                    const shell = root.querySelector("ha-card");
                    const rect = shell.getBoundingClientRect();
                    const buttons = [...root.querySelectorAll("button[data-day]")];
                    const sample = document.createElement("canvas").getContext("2d");
                    function painted(canvas) {
                      if (!canvas?.clientWidth || !canvas.clientHeight) return false;
                      sample.clearRect(0, 0, 24, 24);
                      sample.drawImage(canvas, 0, 0, 24, 24);
                      return new Set(new Uint32Array(sample.getImageData(0, 0, 24, 24).data.buffer)).size > 1;
                    }
                    const full = strip_view === "full";
                    const curve = root.querySelector("svg.strip-curve");
                    return {
                      theme: shell.dataset.theme === strip_theme,
                      view: full ? !!root.querySelector(".forecast.l2") :
                        shell.dataset.view === strip_view && !!root.querySelector(".forecast.compact"),
                      hero: painted(root.querySelector("canvas.live-hero")),
                      photo: root.querySelector("canvas.live-hero")?.dataset.photo,
                      curve: strip_view === "curve" ? !!curve?.getBoundingClientRect().height : !curve,
                      days: buttons.length === days && new Set(buttons.map(b => b.dataset.day)).size === days,
                      icons: buttons.every(b => full ? painted(b.querySelector("canvas.live-tile")) :
                        !!b.querySelector(".wp-icon")?.getBoundingClientRect().width),
                      bounds: rect.width <= width + 1 && buttons.every(button => {
                        const b = button.getBoundingClientRect();
                        return b.width > 0 && b.height > 0 && b.left >= rect.left-1 &&
                          b.right <= rect.right+1 && b.top >= rect.top-1 && b.bottom <= rect.bottom+1;
                      })
                    };
                  }
                """, [theme, view, days, width])
                photo = info.pop("photo", None)
                assert photo == (theme if theme in PHOTO_THEMES or theme == "kridtkysten" else None), (theme, view, days, width, photo)
                assert all(info.values()), (theme, view, days, width, info)

    for view in ("full", *COMPACT):
        card.evaluate("(card, strip_view) => card.setConfig({...settings, strip_view})", view)
        assert not moving(card)
        if view in ("full", "curve"):
            check_sources(card)
        button = card.locator("button[data-day]").last
        button.click()
        expect(card.locator(".detail")).to_be_visible()
        button.click()
        expect(card.locator(".detail")).to_have_count(0)
        for key in ("show_current", "effects"):
            card.evaluate("""(card, [strip_view, key]) => {
              card.setConfig({...settings, strip_view, [key]: false});
            }""", [view, key])
            expect(card.locator("canvas.live-hero")).to_have_count(0)
            expect(card.locator("header")).to_have_count(int(key != "show_current"))
            selector = "canvas.live-tile" if view == "full" else ".wp-icon"
            expect(card.locator("button[data-day] " + selector)).to_have_count(5)
    card.evaluate('card => card.setConfig({...settings, strip_theme: "coast"})')
    assert not scene_changes(card)
    page.emulate_media(reduced_motion="no-preference")
    assert scene_changes(card)
    card.evaluate('card => card.setConfig({...settings, strip_theme: "gondola", strip_view: "mini"})')
    assert scene_changes(card)
    page.emulate_media(reduced_motion="reduce")
    assert not scene_changes(card)
    page.emulate_media(reduced_motion="no-preference")
    card.evaluate('card => card.setConfig({...settings, strip_theme: "coast", animations: false})')
    assert not scene_changes(card)
    card.evaluate('card => card.setConfig({...settings, strip_view: "classic"})')
    expect(card.locator("canvas.live-hero, canvas.live-tile")).to_have_count(0)


def check_editor(page, card):
    page.evaluate("""
      () => {
        const editor = document.createElement("weatherpulse-card-editor");
        const card = document.querySelector("weatherpulse-card");
        document.querySelector("main").append(editor);
        editor.setConfig(settings);
        editor.hass = fixture;
        document.addEventListener("config-changed", event => {
          window.changed = event.detail.config;
          card.setConfig(changed);
          editor.setConfig(changed);
        });
      }
    """)
    editor = page.locator("weatherpulse-card-editor")
    expect(editor.locator("details[open]")).to_have_count(0)
    editor.locator('[data-key="sources"] summary').click()
    editor.locator('[name="language"]').select_option("da")
    expect(editor.locator("section")).to_have_attribute("lang", "da")
    editor.locator('[data-key="design"] summary').click()
    expect(editor.locator("details[open]")).to_have_count(1)
    expect(editor.locator('[name="layout"] option')).to_have_count(10)
    design = editor.locator('[name="layout"]')
    expect(design).to_have_value("2")
    expect(design.locator("option:checked")).to_contain_text("Vejrstriber")
    view = editor.locator('[name="strip_view"]')
    expect(view).to_have_value("curve")
    expect(design).to_be_hidden()
    assert set(view.locator("option").evaluate_all("opts => opts.map(o => o.value)")) == {*COMPACT, "full"}
    tiles = editor.locator("button[data-theme]")
    expect(tiles).to_have_count(4)
    expect(editor.locator('button[data-theme="fjord"]')).to_have_attribute("aria-pressed", "true")
    category = editor.locator('[name="category"]')
    category.select_option("water")
    expect(card.locator("ha-card")).to_have_attribute("data-theme","fjord")
    editor.locator('[data-theme="kridtkysten"]').click()
    expect(card.locator(".live-hero")).to_have_attribute("data-photo","kridtkysten")
    category.select_option("all")
    seen = set()
    for _ in range(12):
        seen.update(tiles.evaluate_all("opts => opts.map(o => o.dataset.theme)"))
        assert editor.locator(".grid img").count() <= 4
        editor.locator('[data-step="1"]').evaluate("b => b.click()")
    assert seen == set(THEMES)
    expect(card.locator("ha-card")).to_have_attribute("data-theme", "kridtkysten")
    view.select_option("side")

    def choose(key):
        for _ in range(12):
            tile = editor.locator(f'button[data-theme="{key}"]')
            if tile.count():
                tile.click()
                return
            editor.locator('[data-step="1"]').evaluate("b => b.click()")
        raise AssertionError(key)

    for choice in ("orbit","coast","dunes","orchard"):
        choose(choice)
        expect(view).to_have_value("side")
        expect(card.locator("ha-card")).to_have_attribute("data-theme", choice)
    expect(editor.locator(".current")).to_contain_text("Æblehaven")
    expect(card.locator("canvas.live-hero")).to_have_attribute("data-photo", "orchard")

    def heights():
        return [card.locator(selector).first.bounding_box()["height"]
                for selector in ("canvas.live-hero", ".forecast")]

    for style, choice, label in (("curve", "diner", "Neon & krom"), ("full", "lighthouse", "Fyrtårnet")):
        choose(choice)
        expect(editor.locator(".current")).to_contain_text(label)
        expect(card.locator("canvas.live-hero")).to_have_attribute("data-photo", choice)
        view.select_option(style)
        hero, forecast = heights()
        editor.locator('[name="scene_scale"]').press("End")
        large_hero, same_forecast = heights()
        assert large_hero > hero and same_forecast == forecast
        editor.locator('[name="forecast_scale"]').press("End")
        same_hero, large_forecast = heights()
        assert same_hero == large_hero and large_forecast > forecast
        cfg = page.evaluate("window.changed")
        assert cfg["scene_scale"] == 150 and cfg["forecast_scale"] == 140
        editor.locator('[data-key="design"] button[data-reset]').click()
        assert heights() == [hero, forecast]
    editor.locator('[data-family="standard"]').click()
    expect(editor.locator('.gallery')).to_be_hidden()
    design.select_option('2')
    expect(card.locator('canvas.live-hero')).to_have_count(0)
    editor.locator('[data-family="animated"]').click()
    expect(editor.locator('.current')).to_contain_text('Fyrtårnet')
    expect(view).to_have_value('full')
    editor.locator('[data-family="standard"]').click()
    for layout in [1, 3, 5, 6, 7, 8, 9, 10, 2, 4]:
        design.select_option(str(layout))
        expect(card.locator(f".forecast.l{layout}")).to_be_visible()
        expect(card.locator("canvas.live-hero")).to_have_count(0)
    editor.locator('[name="days"]').select_option("7")
    expect(card.locator("[data-day]")).to_have_count(7)
    editor.locator('[name="auto_width"]').click()
    expect(editor.locator('[name="width"]')).to_be_visible()
    for axis in ("scale_x", "scale_y"):
        editor.locator(f'[name="{axis}"]').press("ArrowRight")
    cfg = page.evaluate("window.changed")
    assert cfg["days"] == 7 and cfg["layout"] == 4 and cfg["auto_width"] is False
    assert cfg["scale_x"] == cfg["scale_y"] == 101
    editor.locator('[data-key="design"] button[data-reset]').click()
    expect(editor.locator('[name="width"]')).to_be_hidden()
    assert "scale_y" not in page.evaluate("window.changed")
    # Outer spacing must be independent from the internal padding and column width.
    editor.locator('[data-key="margins"] summary').click()
    inset = editor.locator('[data-key="margins"]')
    expect(inset.locator("summary")).to_have_text("Ydre marginer")
    expect(inset.locator("input")).to_have_count(4)

    def geometry():
        return card.evaluate('''card => {
          const outer = card.getBoundingClientRect();
          const inner = card.shadowRoot.querySelector('ha-card').getBoundingClientRect();
          return [inner.top - outer.top, outer.right - inner.right, outer.bottom - inner.bottom,
            inner.left - outer.left, outer.width, card.getCardSize(), Math.ceil(outer.height / 50)];
        }''')

    initial = geometry()
    assert initial[:4] == [0, 0, 0, 0]
    for side, n in zip(("top", "right", "bottom", "left"), (8, 12, 64, 18)):
        slider = inset.locator(f'[name="margin_{side}"]')
        expect(slider).to_have_attribute("min", "0")
        expect(slider).to_have_attribute("max", "64")
        slider.fill(str(n))
        expect(slider.locator("..").locator("output")).to_have_text(f"{n} px")
        assert page.evaluate("side => changed['margin_' + side]", side) == n
    result = geometry()
    assert result[:5] == [8, 12, 64, 18, initial[4]], result
    assert result[5] == result[6], result
    inset.locator("button[data-reset]").click()
    assert geometry() == initial
    assert not any(key.startswith("margin_") for key in page.evaluate("window.changed"))
    editor.locator('[data-key="display"] summary').click()
    editor.locator('[name="show_source"]').click()
    expect(card.locator("header .provider")).to_have_count(0)
    editor.locator('[data-key="motion"] summary').click()
    editor.locator('[name="animations"]').click()
    assert page.evaluate("window.changed.animations") is False
    assert not moving(card)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--shot", action="store_true")
    args = parser.parse_args()
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("WEATHERPULSE_CHROMIUM"))
        page = browser.new_page(viewport={"width": 840, "height": 1000}, offline=True, timezone_id="UTC",
                                device_scale_factor=2 if args.shot else 1)
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.set_content("""<!doctype html><meta charset="utf-8">
            <style>body{margin:0;font:16px sans-serif}main{width:470px}ha-card{display:block}</style>
            <main></main>""")
        page.add_script_tag(path=str(MODULE))
        if args.shot:
            page.emulate_media(reduced_motion="reduce")
            page.clock.set_fixed_time("2026-10-12T10:30:00Z")
        page.evaluate(FIXTURE)
        card = page.locator("weatherpulse-card")
        stub = card.evaluate("card => card.constructor.getStubConfig(fixture)")
        assert stub["layout"] == 2 and stub["days"] == 5
        expect(card.locator(".forecast.compact svg.strip-curve")).to_be_visible()
        expect(card.locator("button[data-day]")).to_have_count(5)
        if args.shot:
            card.evaluate("""card => {
              card.setConfig({...settings, strip_theme: "kridtkysten", strip_view: "mini"});
              const sun = {state: "above_horizon", attributes: {
                elevation: 26,
                next_rising: "2026-10-13T05:40:00Z",
                next_setting: "2026-10-12T16:20:00Z"
              }};
              card.hass = {...fixture, states: {...fixture.states, "sun.sun": sun}};
            }""")
            expect(card.locator("canvas.live-hero")).to_have_attribute("data-photo", "kridtkysten")
            expect(card.locator("canvas.live-hero")).to_have_attribute("data-month", "10")
            target = ROOT / "assets/preview.png"
            target.parent.mkdir(exist_ok=True)
            card.locator("ha-card").screenshot(path=str(target), animations="disabled", omit_background=True)
            print(f"Saved {target}")
        else:
            card.evaluate("""card => {
              for (const strip_view of ["mini", "side", "classic"]) {
                for (const weather_tint of [false, true, false]) {
                  card.setConfig({...settings, strip_view, strip_theme:"coast", weather_tint});
                  const days = card.shadowRoot.querySelectorAll("button[data-day]");
                  if (!days.length || [...days].some(day =>
                    (getComputedStyle(day).backgroundImage !== "none") !== weather_tint))
                    throw Error("Unexpected background in " + strip_view);
                }
              }
              card.setConfig(settings);
            }""")
            check_layouts(page, card)
            check_sources(card)
            check_motion(page, card)
            check_photo_updates(page, card)
            check_live_themes(page, card)
            check_editor(page, card)
            check_seasons(page, card.first)
        browser.close()
    assert not errors, errors
    print("WeatherPulse browser checks passed.")


if __name__ == "__main__":
    main()
