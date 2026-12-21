# Mod Compatibility Assistant — v0.6.2

A Chromium Manifest V3 extension for Microsoft Edge and Chrome. This bug-fix release builds on **v0.6.1**. It retains existing browser-local profile and mod history storage and optional Nexus API settings.

This update preserves a dedicated author Compatibility section, interprets check/cross-marked claims only for the named game, ties compatibility polarity to the version actually following the claim, avoids treating unrelated mod subjects or generic mod-release instructions as game support, and adds regression coverage for the supplied Nexus examples.

## Update in place
1. Extract the ZIP to a new folder.
2. Open PowerShell in the extracted `ModCompatibilityAssistant v0.6.2` folder.
3. Run:

   ```powershell
   powershell -ExecutionPolicy Bypass -File ".\install-update.ps1"
   ```

4. Open `edge://extensions` (or `chrome://extensions`) and click **Reload** on the existing extension. Refresh any open Nexus page.

The installer backs up the existing project in Documents\ModCompatibilityAssistant before copying release files. Keep the same unpacked-extension directory and browser profile. Do not remove and re-add the extension if you want to preserve its storage. Steam checks use the existing alarms permission. No new extension permissions are required in v0.6.2; no Steam account or API key is requested.

## Game Profiles
- Each card shows the latest known human-readable public version, platform, tracked-mod count and last game update date. A manual compatibility target is shown only when configured.
- Select a different game using Select. Expand Edit Game Settings to edit its public version, compatibility target, Game Update Keywords, update date and Steam App ID. View tracked mods expands the saved checks.
- Compatibility target displays the resolved version and a compact Automatic/Manual badge. Typing a version pins a manual target; select Use latest or clear the input to return to automatic mode. Save changes applies the selection. The latest public version can still be edited independently.
- Steam public build IDs and last check times are tucked into Advanced Version Information. Installed Steam build, installed version, and installed-build comparisons are removed from the interface. Legacy storage values are retained for backward compatibility.
- Steam refresh runs when adding a Steam profile, manually using Refresh Steam, and approximately daily while the browser is running. An additional one-time discovery check is scheduled after updating. It uses the third-party api.steamcmd.net public-branch metadata service and Steam developer release notes. Steam build IDs are not human-readable game versions. When a new build has no reliable version label, the last known label is marked as needing review. Manual compatibility targets are not changed.
- Nexus game names are cleaned before Steam searches (e.g. Ready or Not mods → Ready or Not). If the first search is inconclusive, punctuation-normalized name and Nexus domain searches are attempted. The domain is a matching clue, not a literal Steam App ID. Exact/strong identity matches are preferred, not fuzzy partial titles; confirmed Steam names and App IDs are saved. If available, build metadata confirms that an automatically selected item is a base game. If no reliable match exists, choose a candidate under Advanced Version Information or enter a known App ID manually. Existing profiles are retained and missing App IDs are retried.
- Non-Steam games use the same analysis engine and allow manual version/date settings.

## Release version discovery
- The documented public Steam News API is queried for the selected Steam App ID, restricted to developer community announcements. Steam Store's public event transport is a best-effort fallback if the News API cannot identify a matching release; this fallback is not a documented stable API.
- A readable public branch version label takes precedence. Otherwise a patch/release announcement with an explicit version and matching build reference (high confidence) or close release timing (medium confidence) can supply the version. Date correlation is an inference, not a verified build mapping. A conflict, old announcement, or ambiguous competing version is not promoted. A successful detection is cached for the exact App ID and build ID.
- Ready or Not release-title example: 1.6.1, family 1.6, The Fifth Gate. Cyberpunk release-title example: 2.51 (official spelling). These examples are regression fixtures; no game-specific IDs/versions are hardcoded in the resolver.
- Advanced Version Information shows the developer release title, source, confidence and check date, with reference links to Steam News, SteamDB's patch/build pages and Steam Index. SteamDB and Steam Index are not automatically scraped.
- Manual version overrides are retained; Use detected version returns to auto-discovery. If an announcement cannot be found, the target may still display Latest (version unknown); manually enter a known label when needed.

## Game Update Keywords
Enter one relevant update name, abbreviation or phrase per line. For example, Ready or Not might use The Fifth Gate, Fifth Gate, and TFG for the corresponding update. Keywords are scoped to their game and target. When the target changes, older keywords are retained but inactive until edited or explicitly reassociated. A name explicitly identified in the selected official release title populates update keywords automatically; generated acronyms such as TFG appear as suggestions that can be added. Editing the active keyword list saves a user override for this target, even if you clear it. Generic relative words such as latest are not keywords.

## Compatibility analysis
- Reads the mod title, summary, description, author Notes, a separately preserved Compatibility section, Known issues/Bugs, changelog, requirements, installation instructions, file names/descriptions and narrowly selected permissions/credits and version metadata, where exposed in the Nexus DOM. Multiple recognized description containers are considered; a short summary no longer wins simply because it is the first match. HTML line breaks and bold/semantic headings are preserved. AI Disclosure, known comment and recommendation containers and common boilerplate are filtered. Links in Requirements, bare named requirements and conditional requirements are recognized separately from unrelated game-level requirements. Linked dependencies can be opened from the on-page panel where the link is a valid Nexus mod URL.
- Expand Scan details in the panel or popup to inspect which sections were captured, character counts and short previews. A missing full description adds a diagnostic to Unverified, instead of silently implying the whole page was read. This does not fetch other tabs or hidden information. Recheck Mod in the popup and Recheck on the mod-page panel force a fresh scan of currently loaded content, with a completion response from the background worker. The popup matches the active mod rather than displaying an unrelated last result.
- Source-labelled evidence distinguishes positive claims, negative claims, requirements and mentions. Check/cross markers count as compatibility evidence only inside a labeled Compatibility section that names the current game. Positive/negative wording must relate to the selected version at the support/conflict cue; generic statements about other mods and claims whose explicit subject is another named product do not set this mod's game verdict. A title or named-update mention alone does not prove compatibility. An explicit numbered support/incompatibility statement in the title may provide medium-confidence evidence; body statements take priority when available.
- Version references are classified as game-version candidates, mod versions, file versions or unclassified. Zero-padded patch forms can match; compact spellings such as 2.51 and 2.5.1 are considered in either direction only with explicit support context and medium confidence. Officially linked release-family numbers plus a recognized named update can support a medium-confidence likely-compatible verdict, but do not verify exact-patch compatibility. Nearby non-identical patch releases remain possible discrepancies, not interchangeable.
- Explicit author statements such as Works for 2.5 and 2.51 can yield Likely compatible for 2.5.1. Generic latest/current language is time-relative, used only in automatic mode, and must have a game/version/update context; an installation instruction such as “Download the latest release” alone is not game-version evidence. A contrary explicit game-version reference will prevent a positive match based solely on a broad update name.
- Mod-to-mod details distinguish dependencies, conflicts, co-op/multiplayer requirements and features, installation order, optional file instructions, recommended/optional dependencies, known issues and untested notes. These are heuristic author-text findings, not a full dependency graph or confirmation of your installed mods.
- Dynamic content changes can trigger a rescan. Changes to the matching game profile, target, release keywords or API key also trigger a new analysis, but adding a history record does not. The panel can be minimized or closed; a closed panel stays hidden unless you navigate or explicitly reopen it via Recheck Mod. Legacy results and changed compatibility contexts are marked for recheck. New history records retain the evidence snapshot and a bounded raw-text excerpt rather than the entire author description, to limit local storage growth.
- The API key is optional. Its mod version is metadata only; the API's author summary and description may supplement page evidence. The key is stored locally in your browser, unencrypted by this extension, and used only for Nexus API requests.

## Limits and validation
The extension cannot inspect installed games, downloaded archives, unloaded Nexus tabs, or independently certify compatibility. It does not crawl comments or forums. The page parser depends on Nexus markup; new markup or inaccessible content may require fixes. The same engine can work across Nexus game domains but missing evidence always remains unverified.

Automated checks:
- `node tests/compatibility.test.js` (7 engine groups, 12 prior regressions, and 12 v0.6.2 issue-specific cases covering checkmark support, external subjects, version direction, generic latest-release text, DLC mentions, and ambiguous title versions).
- `node tests/background.test.js` (mocked storage and Steam metadata integration).
- `node tests/steam-version.test.js` (release parser, ambiguity, stale patches, source filtering, keyword and family matching).
- `node tests/release-integration.test.js` (automatic discovery, manual overrides, stale build labels, fallback, cache and migration).
- `node tests/popup-target.test.js` (automatic/manual mode input and save logic in a mock DOM).
- `node tests/page-evidence.test.js` (Steam name matching and candidate rejection, pasted Cyberpunk description, five dependencies, notes, issues and title claims).
- `node tests/reader-dom.test.js` (DOM-double fixture for competing summary/description containers, inline links and line breaks, preserved Compatibility heading and checkmarked game list, author headings and exclusions).
- `node tests/content-recheck.test.js` (mock content-script and background response, automatic configuration rechecks, no history-write loop, hidden-panel behavior).
- `python tests/browser_fixture.py` (optional real local browser fixture; requires Playwright and a Chromium installation. Not run in this environment because the Python Playwright package is not installed). On Windows adjust the Chromium executable path in that test.
- JavaScript syntax, manifest, popup IDs, and archive integrity checks.

Live Edge/Nexus and Steam checks still need user verification. Select Ready or Not, expand Edit Game Settings, press Refresh Steam and verify its detected version/source and target. Then recheck ArchiveXL and RedLocations for Cyberpunk 2077 2.51 (the compatibility checklist and RedLocations' direct patch claim should be positive; the ArchiveXL sentence on the RedLocations page should remain a mention, not an incompatibility verdict). Recheck MARPAT Domestic Guard and Ada Wong Outfit for Ready or Not 1.6.1; DLC/title references alone should remain unverified. Also test World War Weapon Pack 2, Silent SWAT, Syringe and LSPD First Spear. Open Scan details if the live page still fails to capture the full description. These expected results are based on supplied excerpts, not live verification.
