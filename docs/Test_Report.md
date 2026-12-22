# Test Report — frontend

Release 1.0.0 · run 2026-12-21 · Node 20, Vite 5.4.11, vitest 2.1.8

**Result: 15 passed, 0 failed** (4 test files). Lint: 24 files, 0 problems. Production build: OK.

| Check | Command | Result |
|---|---|---|
| Unit tests | `npm test` | 15 passed (format, api client incl. password-free mode, store, view registry) |
| Lint | `npm run lint` | 24 files, 0 problems |
| Build | `npm run build` | index 143 kB, three 477 kB, echarts 698 kB (gzip 47 / 121 / 233 kB) |
| End-to-end | `tests/e2e/e2e_screens.py` against a running backend | all 17 views rendered with no page errors after 240 simulation steps; screenshots in `docs/screenshots/` |

## Unit test output

```
 ✓ tests/unit/api.test.js (4 tests) 5ms
 ✓ tests/unit/format.test.js (6 tests) 20ms
 ✓ tests/unit/views.test.js (1 test) 2ms
 ✓ tests/unit/store.test.js (2 tests) 2ms
 Test Files  4 passed (4)
      Tests  15 passed (13)
```

## End-to-end result

```json
{
 "session": "sim-75f19b5912",
 "steps": 240,
 "errors": {
  "overview": [],
  "flowsheet": [],
  "furnace3d": [],
  "schematic": [],
  "dynamic": [],
  "alarms": [],
  "steady": [],
  "materials": [],
  "shaft": [],
  "settler": [],
  "heat": [],
  "thermo": [],
  "estimation": [],
  "ml": [],
  "mpc": [],
  "scenarios": [],
  "admin": []
 }
}
```

## Not covered

* Browsers other than Chromium (Playwright Chromium used for e2e).
* Visual regression against stored images.
