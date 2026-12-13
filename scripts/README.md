# Maintaining the profile

Use Node.js 22 or later from the repository root. The renderer uses built-in modules and reads the saved public data in `data/` by default.

```sh
node scripts/build.cjs
node --test
```

The generator rewrites `README.md` and the artwork in `assets/`. Edit the sources here to keep changes across refreshes.

| File | What to edit |
| --- | --- |
| `build.cjs` | Section order, accessibility text, links and phone images |
| `panels.cjs`, `driver-lettering.cjs` | Profile layout, role lettering, cards and activity graph |
| `contacts.md` | Résumé, email and portfolio destinations |
| `illustrations.cjs` | Motorsport illustrations on the project cards |
| `circuit.cjs`, `lights.cjs`, `car.cjs` | Moon circuit, moving stars and car drawings |
| `moon.cjs` | Moon rotation speed in seconds per turn. The animated view uses `art/moon-spin.jpg` and the reduced-motion view uses `art/moon.png`. |
| `stats.cjs` | Repository selection, language totals and streaks |
| `github.cjs` | GitHub queries and validation |

## Data and refreshes

[Refresh profile](../.github/workflows/refresh-profile.yml) runs on a six-hour schedule, on changes to the workflow, scripts or tests on main, and on manual dispatch. It uses the workflow token to run `node scripts/build.cjs --refresh`. The workflow tests the result and pushes only changed generated files. A failed fetch or test leaves the last published version intact.

- The circuit shows the five largest languages by bytes. Percentages use all languages in original, public, unarchived repositories, excluding the profile repo.
- Project cards follow the first four eligible pins. Recently pushed projects fill empty slots. The latest push uses the same eligibility rules. The public repo count includes all public repos.
- The graphs cover 30 and 365 UTC days through the refresh date. Streaks count consecutive days with contributions. The current streak ends on the refresh date.
- Bio, portrait and X link come from the public profile. The job title and drawings are part of the design.
