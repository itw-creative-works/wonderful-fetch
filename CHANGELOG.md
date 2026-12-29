# CHANGELOG

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

## Changelog Categories

- `BREAKING` for breaking changes.
- `Added` for new features.
- `Changed` for changes in existing functionality.
- `Deprecated` for soon-to-be removed features.
- `Removed` for now removed features.
- `Fixed` for any bug fixes.
- `Security` in case of vulnerabilities.

---
## [Unreleased]

## [2.0.8] - 2026-12-28

### Changed
- (no issue) - The tests run against a small local server instead of httpbin.org, so they need no internet.

### Removed
- (no issue) - The install counter `itwcw-package-analytics` is gone from the dependencies.

---
## [2.0.7] - 2026-12-19
### Fixed
- The ES module build (`import fetch from 'wonderful-fetch'`) can download a file under Node. It used to throw `Dynamic require of "stream" is not supported`.

---
## [2.0.6] - 2026-07-24
### Added
- Declared publish intent explicitly with `private: false` and `publishConfig.access`.

### Changed
- Updated `mocha` to 11.7.6 and `prepare-package` to 2.1.0.

### Removed
- Removed the Code Climate badge and `.codeclimate.yml`. The service is retired and the badge rendered as "retired badge".

---
## [2.0.5] - 2026-04-07
### Fixed
- Use `globalThis.fetch` instead of bare `fetch` to prevent variable shadowing bugs
- Uppercase HTTP methods in fetch config to fix Node 22 undici rejecting lowercase `PATCH`

### Added
- 11 new tests: no-options default, complete output with text/raw, custom cache breaker, Digest auth, contentType json override, PATCH method, retry success, network errors, error message content, non-image downloads (28 → 39 total)

## [2.0.0] - 2026-03-15
### Removed
- Dropped `json5` dependency — uses native `JSON.parse()` everywhere
- Removed firebase authorization logic (handled by `authorized-fetch.js` in UJM)
- Removed `referrer` option (no consumers)
- Removed legacy shorthand options (`options.raw`, `options.json`, `options.text`)

### Added
- ESM source with proper `export default` and named `export { WonderfulFetch }`
- `exports` field in package.json for dual ESM/CJS resolution
- IIFE/CDN build at `dist/wonderful-fetch.min.js`
- Exponential backoff retry logic (3s * attempt, capped at 60s)
- AbortController-based request timeouts
- 28 tests covering all options (up from 8)

### Changed
- Complete rewrite from single 380-line monolith to modular architecture (`src/lib/*.js`)
- Migrated build system to `prepare-package` v2 (bundle mode: ESM, CJS, IIFE)
- Replaced `.npmignore` with `files` field in package.json
- `dist/` is now gitignored (built artifacts not committed)
- Updated README with modern examples and full options table
- Replaced deprecated test endpoints with httpbin.org

### Fixed
- Download streaming now uses `Readable.fromWeb()` for Node 18+ native fetch compatibility

## [1.3.0] - 2024-12-19
### Added
- If `options.referrer` is set to `true` (this is the default), the `x-wonderful-fetch-referrer` header will be added to the request with the value of the current url.

## [1.0.0] - 2024-06-19
### Added
- Initial release of the project 🚀
