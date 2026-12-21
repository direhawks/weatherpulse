"""Run after node scripts/build.mjs. Use --shot to refresh the public preview."""

import argparse
import os
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]
MODULE = ROOT / "dist/weatherpulse-card.js"

# No dashboard or network access. The card and editor consume the same states.
FIXTURE = """
() => {
  const forecast = [
    ["partlycloudy", 16, 8, 0.3, 25], ["sunny", 19, 9, 0, 5],
    ["rainy", 14, 8, 4.8, 85], ["lightning-rainy", 12, 6, 8.2, 95],
    ["partlycloudy", 17, 7, 0, 15], ["cloudy", 16, 8, 0.7, 45],
    ["windy", 13, 6, 0, 10]
  ].map(([condition, temperature, templow, precipitation, precipitation_probability], i) => ({
    datetime: new Date(Date.UTC(2026, 4, 11+i, 12)).toISOString(),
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
                    card.setConfig({...settings, days, layout});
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
    card.evaluate("card => card.setConfig(settings)")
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
    for layout in [1, 3, 5, 6, 7, 8, 9, 10, 2, 4]:
        design.select_option(str(layout))
        expect(card.locator(f".forecast.l{layout}")).to_be_visible()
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
        page = browser.new_page(viewport={"width": 840, "height": 1000},
                                device_scale_factor=2 if args.shot else 1)
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.set_content("""<!doctype html><meta charset="utf-8">
            <style>body{margin:0;font:16px sans-serif}main{width:470px}ha-card{display:block}</style>
            <main></main>""")
        page.add_script_tag(path=str(MODULE))
        page.evaluate(FIXTURE)
        card = page.locator("weatherpulse-card")
        stub = card.evaluate("card => card.constructor.getStubConfig(fixture)")
        assert stub["layout"] == 2 and stub["days"] == 5
        expect(card.locator(".forecast.l2")).to_be_visible()
        expect(card.locator("button[data-day]")).to_have_count(5)
        if args.shot:
            target = ROOT / "assets/preview.png"
            target.parent.mkdir(exist_ok=True)
            card.locator("ha-card").screenshot(path=str(target), animations="disabled", omit_background=True)
            print(f"Saved {target}")
        else:
            check_layouts(page, card)
            check_sources(card)
            check_motion(page, card)
            check_editor(page, card)
        browser.close()
    assert not errors, errors
    print("WeatherPulse browser checks passed.")


if __name__ == "__main__":
    main()
