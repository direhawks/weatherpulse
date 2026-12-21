# WeatherPulse

- Prepare changes locally. Show a working preview and a brief Danish summary. Wait for explicit GO before pushing changes, opening a pull request or publishing a release unless the request already authorises publication.
- Keep the English README short and update assets/preview.png when the card changes. Use fictional weather data and anonymous entities. Keep private dashboard data, uploads, caches and build outputs out of Git.
- Build with `node scripts/build.mjs`. Maintain both regression suites. Run `node --test test/*.test.cjs` and `python test/browser.py` with Playwright and Chromium.
- Update CHANGELOG.md with the release version and notes. Include the version in the pull request and merge titles. Honour main protection and all required checks. Follow the main workflow through publication.
- Verify that the release contains only weatherpulse-card.js and matches the tested build. Remove temporary files. Report the release link, test results, cleanup and any limitations in Danish.
