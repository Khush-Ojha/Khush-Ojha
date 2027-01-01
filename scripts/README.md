# Maintaining the profile

Use Node.js 22 or later from the repository root. The renderer uses built-in modules and reads the saved public data in `data/` by default.

```sh
node scripts/build.cjs
node --test
```

The generator rewrites `README.md`, `evidence/skills.md` and the artwork in `assets/`. Edit the sources here to keep changes across refreshes.

| File | What to edit |
| --- | --- |
| `build.cjs` | Section order, accessibility text, links and phone images |
| `panels.cjs`, `driver-lettering.cjs` | Profile layout, role lettering, cards and activity graph |
| `profile.md` | Role, availability, location, skill groups, source examples and project details |
| `contacts.md` | Résumé, email, portfolio and LinkedIn destinations |
| `illustrations.cjs` | Moving brake rotor, wing airflow, suspension and steering wheel on the project cards |
| `skills.cjs` | Individual technology icons and wrapping for new skills |
| `evidence.cjs` | Engineering Evidence rows and the optional merged contribution |
| `work.cjs` | Public pull request selection for current work and external contributions |
| `notes.cjs` | Expandable engineering notes and commit-specific source links |
| `motion.cjs` | Orbital glint, section highlights and their timing within a lap |
| `circuit.cjs`, `lights.cjs`, `space.cjs`, `car.cjs` | Moon circuit, layered starfield, dividers and car drawings |
| `moon.cjs` | Moon rotation speed in seconds per turn. The animated view uses `art/moon-spin.jpg` and the reduced-motion view uses `art/moon.png`. |
| `stats.cjs` | Repository selection, language totals and streaks |
| `review.cjs` | Revision checks, skill links and refresh warnings |
| `github.cjs` | GitHub queries and validation |

## Data and refreshes

[Refresh profile](../.github/workflows/refresh-profile.yml) runs on a six-hour schedule, on changes to the workflow, scripts, tests or `evidence/README.md` on main, and on manual dispatch. It uses the workflow token to run `node scripts/build.cjs --refresh`. The workflow tests the result and pushes only changed generated files. A failed fetch or test leaves the last published version intact.

- The circuit shows the five largest languages by bytes. Percentages use all languages in original, public, unarchived repositories, excluding the profile repo.
- Project cards follow the first four eligible pins. They always keep GitHub’s order. Recently pushed projects fill empty slots. The latest push uses the same eligibility rules. The public repo count includes all public repos.
- Race History shows January through December of the refresh year in UTC. Totals cover January 1 through the refresh date. Future dates are hollow. Only days with contributions light up during the scan.
- The portrait and X link come from GitHub. An optional `## Introduction` section in [profile.md](profile.md) adds a line between the contact links and the circuit. Omitting it keeps the panels together even when the GitHub bio changes. Alternative roles use native type. Each skills line uses `- Group | First skill, Second skill`. Edit the lines as your stack changes.
- The five contact images stay together. Add links in [contacts.md](contacts.md) to activate Résumé and Portfolio. LinkedIn uses the configured URL and X follows the public GitHub profile. Set or clear Location and Work preferences in [profile.md](profile.md).
- The highlighted car represents the primary language of the most recently pushed eligible repository. A public pull request updated in the last 14 UTC days in one of the owner's eligible projects takes priority. The highlight only appears for a language in the top five.
- Open source shows one merged public pull request in another owner's repository. The two pull request searches each check up to 25 recently updated public matches. The workflow reads public metadata and never executes project code.
## Changing projects and skills

1. Reorder your GitHub pins. The next successful refresh picks up project names, descriptions and primary languages. Each card has its own content hash for every size and motion setting.
2. In [profile.md](profile.md), copy a block under **Projects** and use the exact repository name for the heading. **Title**, **Technology** and **Summary** override the display name, add a second technology and override the GitHub description respectively. Remove optional lines you do not need. Keep the wording short enough for a phone.
3. To add an engineering note, set **Revision** to the full 40-character commit ID from the default branch. Set **Source** to a file path with optional line numbers such as `src/main.go#L20-L34`. Fill in **Question**, **Problem**, **Implementation**, **Trade-off** and **Next step**.
4. To show a result, [repeat the measurement](../evidence/README.md) and document it under its own level-two heading there. Include a link to the project source at that same commit. Use the heading anchor without the hash for **Report**. Set **Topic**, **Result**, **Detail** and optionally **Evidence title**. The refresh never runs another repository’s code or repeats experiments.
5. Under **Engine specifications**, edit the skills and their group names. Match each group to a heading under **Source examples**. Each bullet starts with the bold skill name and links to a file at a specific commit. Use the existing format for two skills sharing one example. A group with no current examples stays unlinked.
6. Set **Availability**, **Location** and **Work preferences** independently. Clear any paragraph to hide it. These settings affect the README only.

Review warnings in the build output or the GitHub Actions run. New pins without custom details still appear. If a project with a configured revision gets a new default-branch commit, even for a documentation change, the card falls back to its primary language and GitHub description. Its title stays. The note, result and affected source examples disappear until you verify and update their revisions. Unpinning a project removes its note and result when it leaves the four featured slots. Examples from eligible unpinned repositories can still support skills. Links to this profile’s own historical workflow and tests stay pinned across automated refreshes.

The checks compare commit IDs and report links. Check the contents of linked files and the accuracy of line numbers yourself when editing the Markdown. Older local snapshots without commit IDs use the saved details until the next live refresh.

## Behind the circuit

I built this profile with animated SVGs. A scheduled GitHub Actions workflow refreshes the public data every six hours and generates the profile README, including phone and reduced-motion versions of the artwork.

## How the circuit works

```mermaid
flowchart LR
  A[Public GitHub data] --> B[Language bytes and pins]
  B --> C[Five cars and four builds]
  C --> D[Desktop and phone SVGs]
  D --> E[README pictures]
  A --> F[Daily contributions]
  F --> G[Calendar-year contribution grid]
  G --> E
```

[The circuit](circuit.cjs) uses three matching 120° sectors. Cubic curves join the samples into one closed lap. The renderer estimates curvature to slow each car before bends, then samples travel time to place the cars. The rear light brightens during deceleration.

The camera drifts over 40 seconds while each car takes 20 seconds per lap. Perspective projection turns the 3D points into SVG paths. The far rail and cars draw first, then the moon, then the front crossing. One continuous base rail keeps the joins smooth as the camera turns.

[The moon](moon.cjs) cycles through 640 views in 80 seconds. The phone atlas uses 56-pixel frames and the desktop atlas uses 96-pixel frames. On phones, two-line language labels follow the cars and fade at the moon crossing. Three layers of [stars](space.cjs) drift at different speeds to give the background depth.

Featured Builds groups four independently linked project images in pairs. At viewport widths of 1024, 1160 and 1280 pixels the cards use intrinsic widths of 312, 366 and 420 pixels respectively. Below 1024 pixels the taller phone cards wrap into a single column. Pairs can also wrap if the available space is narrower than their combined width. Each animated panel has a still version for readers who prefer reduced motion.

The renderer samples the cars over a 40-second loop. For long animation sequences it drops redundant intermediate keys only when linear interpolation stays within the tolerances in `circuit.cjs`. The track, camera, moon and front/back layer changes retain their original samples.

Each card position has its own racing illustration. Changing the pinned projects updates the text and links while keeping the four illustrations in place.

[Section highlights](motion.cjs) follow a 20-second lap from the lunar horizon to the Race History grid. Each SVG starts independently as it loads, so the timing can vary between sections. The contact row stays still.
