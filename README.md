# Warrior II — PilotsDeck

Community/personal Stream Deck profile for the Just Flight PA-28-161 Warrior II in X-Plane 12. Designed for the 15-key (5 × 3) Stream Deck and PilotsDeck 0.9.8-2026.12.02.1948.

**Baseline: v0.2.1.** The original standalone profile imported successfully and the owner reported that it works on their simulator on December 6, 2026. This is not an assertion that all 165 actions were individually live-tested. The original PPP has not been confirmed to install end-to-end; standalone import is confirmed with assets already installed.

![Home page](docs/baseline/WarriorII_home_preview.png)

## Getting started

Install Node.js 20 or newer and Git. No npm dependencies, Python, aircraft installation or original C172 export are needed to build.

```sh
npm test
npm run build
```

The `dist/` folder contains the standalone `.streamDeckProfile`, complete `.ppp` and a current CSV of PilotsDeck bindings. To install on the existing machine, double-click the standalone file and select the profile in Stream Deck. The standalone requires the WarriorII graphics installed by the original PPP. For a fresh installation, use PilotsDeck Profile Manager with the PPP; if profile import fails, check the asset installation and import the standalone separately. Preserve the last working profile and mappings until the new version is tested.

## Source layout

| Path | Purpose |
| --- | --- |
| `src/pages/*.json` | Native v11 action settings, one editable manifest per named page |
| `src/pages.json` | Maps friendly filenames to native UUIDs |
| `src/profile.json` | Profile metadata and page ordering |
| `src/release.json` | Release version, output names and profile UUID directory |
| `src/page-images/` | Stream Deck navigation and cached page images |
| `src/pilotsdeck-assets/Images/WarriorII/` | 225 original PNG assets |
| `scripts/build.mjs` | Dependency-free Node.js packaging and static checks |
| `docs/baseline/` | Original mapping, layout, notes and observed binding-name fixture |
| `releases/v0.2.1/` | Exact original, unchanged distribution files for recovery |
| `docs/TESTING.md` | Manual simulator regression checklist |

The page JSON is authoritative. `docs/baseline/layout-v0.2.json` and its CSV are historical records, not build inputs for individual actions. Edit the appropriate `src/pages/` JSON rather than the historical layout. `dist/bindings-current.csv` is generated from actual action settings every build. Coordinates are zero-based `column,row`; `0,0` is the top-left key. Navigation and action IDs are intentionally preserved. The build preserves the complete working v11 schema rather than trying to reconstruct it from defaults.

## Make a change

```sh
git switch -c fix/issue-description
# Edit the appropriate src/pages/*.json file and any affected images.
npm test
npm run build
git diff
```

For example, a battery fix belongs in `src/pages/home.json`, key `0,0`, under `Settings.settingsModel`. `Address` controls the displayed value, `AddressAction` is the command/write target, and `OnState`/`OffState` govern dynamic graphics. Do not blindly substitute one field for another. Test both pressing a key and clicking the cockpit switch. Duplicated switches on START and HOME may need matching edits. `AddressMonitor` is retained as-is from the baseline, including inherited values; verify whether any mismatch matters before changing it.

If editing in the Stream Deck UI, export the changed profile first, back up the repo, then open the export as a ZIP archive (copy it and rename the copy to `.zip` if needed). Locate the intended page manifest by `Name` and compare the action settings to the corresponding source JSON. Copy the specific changed settings (and any new artwork) rather than blindly replacing every manifest or UUID. Exported profiles may have changed IDs or machine-specific metadata. Keep `src/pages.json`, `src/profile.json`, folder targets and page indices consistent. There is no automated UI-to-source sync in this version.

## Cut a release

1. Update `version` in both `package.json` and `src/release.json` (for example, `0.2.2`).
2. Update `CHANGELOG.md` and package notes in `src/pilotsdeck-package.json`.
3. Run `npm test` and `npm run build`.
4. Back up the existing installation and import the new standalone profile; the same profile UUID is used by default, so the software may replace the existing profile rather than create a second one. Change profile IDs only intentionally and validate navigation. Retest the new release in X-Plane on the ramp.
5. Commit the source changes and tag the tested commit.

```sh
git add .
git commit -m "Fix: describe the change"
git switch main
git merge --no-ff fix/issue-description
git tag -a v0.2.2 -m "Warrior II v0.2.2"
```

Build artifacts are ignored by Git under `dist/`. Attach them to your GitHub Release if desired. The original v0.2.1 release binaries are the intentional exception, checked in for rollback.

## GitHub (optional)

Create an empty **private** repository on GitHub (no initial README or license), then run these commands from the project folder, replacing the URL with your own:

```sh
git remote add origin https://github.com/YOUR-USERNAME/warrior-ii-pilotsdeck.git
git push -u origin main
git push origin --tags
```

Use Issues to record each bug and a branch per fix. The included GitHub Actions workflow validates pushes and pull requests; Issues has a simulator bug template. No GitHub repository has been created or pushed by ChatGPT.

## Scope, privacy and limitations

- Static checks cover coordinates, unique action/page IDs, navigation targets, native schema version, references to local custom images, and primary binding names against the observed subset of the owner's runtime exports. New names require verification in DataRefTool and then a fixture update. These checks do not validate simulator behavior, DataRef writability, every auxiliary setting, formatting or image-state logic.
- The baseline contains disabled inherited long-press settings and references to standard PilotsDeck built-in assets from the native action template. They are not active dependencies or distributed third-party art. Do not enable them without checking the settings. The repository preserves the working configuration rather than cleaning it up speculatively.
- No Just Flight aircraft files, full runtime exports, logs or original C172 profile archives are included. The exact original distribution and root manifest retain a device UUID; remove or anonymize machine-specific metadata before public sharing. The profile was derived in part from the user's C172 action configurations. Review upstream terms and permissions before public distribution; no blanket open-source license has been assigned to these materials. Not an official product of Just Flight, Laminar Research, Elgato or PilotsDeck.
- Built for simulation only, not real aircraft operation. User confirmation of baseline operation does not establish full coverage. Test ignition, fuel selector, ground equipment, autopilot, transponder and radio scaling separately.

PilotsDeck upstream: https://github.com/Fragtality/PilotsDeck

### Custom button artwork

Open [`tools/button-maker/index.html`](tools/button-maker/index.html) locally in your browser (double-click in File Explorer). Create matching 144 × 144 switch, command, navigation or blank PNGs without installing any software. See [button maker instructions](tools/button-maker/README.md) for the live PilotsDeck artwork and import workflow.
