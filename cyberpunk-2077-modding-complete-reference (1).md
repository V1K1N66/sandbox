# Cyberpunk 2077 Modding — Complete AI Reference (Single Page)

> **Compiled 2026-09-02** (sources archived 2026-09-01–02) from the REDmodding wikis (`cyberpunk-2077-modding`, `wolvenkit`, `redscript`, `cyber-engine-tweaks`), docs.red4ext.com, the WolvenKit & jac3km4 GitHub repos, NativeDB, and the codeberg decompiled-scripts mirror.
> Purpose: grounding material for an AI assistant that needs to **create, fix, or update Cyberpunk 2077 mods**. Content is provenance-dated throughout; wikis evolve, so when in doubt re-fetch (live-docs access tricks: **Part 4, §4.7**).

## Page map

| Part | Contents |
|---|---|
| **Part 1** — WolvenKit GitHub org | pinned repos, members, links |
| **Part 2** — Getting started: making mods | community rules, CDPR fan-content policy, which guide for which mod type |
| **Part 3** — WolvenKit wiki: Getting Started (10 pages) | install (Win/Linux), nightly + bug reporting, ELI5 config, the validate exercise (ENT→APP→MESH→MLSETUP topology), first texture mod, troubleshooting, full wiki index |
| **Part 4** — The wider modding ecosystem | tool map · game directory layout · TweakXL/YAML modding · analysing other mods · CET Lua + console · **§4.7 live docs access for AI agents** · tweak record types · spawn codes · browsing TweakDB |
| **Part 5** — REDscript compact reference | hooks & annotations, verified hook targets, no-`main()` rule, **§8 AI anti-hallucination rules**, troubleshooting, framework distinctions |
| **Part 6** — REDscript full source texts (Appendices A–R) | wiki pages, ~30-target hook catalogue, toolchain (compiler / language server / debugger), log-file reference, data types & operators, modules, logging |

## The five mod types at a glance

| Type | Files | Install location | Covered in |
|---|---|---|---|
| Asset/archive (textures, meshes, items) | `.archive` | `archive\pc\mod` | Parts 1 & 3, §4.4 |
| TweakDB/stat | `.yaml` (TweakXL) | `r6\tweaks` | §4.3, §4.8–4.10 |
| REDscript | `.reds` | `r6\scripts` | Parts 5 & 6 |
| CET | `init.lua` (+ `.lua`) | `bin\x64\plugins\cyber_engine_tweaks\mods\<mod>` | §4.5 |
| RED4ext plugin | `.dll` | `red4ext\plugins\<mod>` | §4.7 (docs.red4ext.com) |

## Ground rules for AI use

1. **Never invent** classes, methods, events, records, enums, file paths, or signatures — verify against NativeDB, the decompiled scripts, or a working mod first (full rules: **Part 5, §8**).
2. **Log before guessing**: `r6\logs\redscript_rCURRENT.log`, `red4ext\logs\red4ext.log`, `red4ext\plugins\TweakXL\TweakXL.log`, `bin\x64\plugins\cyber_engine_tweaks\cyber_engine_tweaks.log` (full table: **Part 6, Appendix H**).
3. **Never base TweakXL records on `inlineX` records** — their numbering changes silently between game updates (**Part 4, §4.3**).
4. Hook annotations (`@wrapMethod` etc.) can't target native functions or other mods' classes (**Part 6, Appendix E**).
5. Preserve vanilla behaviour with `wrappedMethod(...)` unless replacing intentionally (**Part 6, Appendix E**).

*Deep tutorial chains (Boe6's car guide, NPC/NPV guides, Adding New Items, New Iconic Weapon) are linked but not converted — fetch on demand via §4.7.*

---
# WolvenKit & Cyberpunk 2077 Modding — Merged Reference

> **Contents merged from four source groups (archived/converted 2026-09-01):**
>
> 1. **RED Modding tools (WolvenKit GitHub organization)** — https://github.com/WolvenKit
> 2. **Getting started: Making mods (Cyberpunk 2077 Modding wiki)** — https://wiki.redmodding.org/cyberpunk-2077-modding/modding-guides/getting-started-making-mods
> 3. **WolvenKit wiki — Getting Started section (all 10 pages) + full wiki index** — https://wiki.redmodding.org/wolvenkit
> 4. **The wider modding ecosystem (Cyberpunk 2077 Modding wiki + Cyber Engine Tweaks wiki)** — tool map, game directory, TweakXL/YAML tweak modding, analysing other mods, CET mod structure & console commands

---

## Table of Contents

- [Part 1: WolvenKit — GitHub Organization](#part-1-wolvenkit--github-organization)
- [Part 2: Getting Started: Making Mods](#part-2-getting-started-making-mods)
- [Part 3: WolvenKit Wiki — Getting Started](#part-3-wolvenkit-wiki--getting-started) — [3.1 Home](#31-home--what-is-wolvenkit) · [3.2 Download, Install & Setup](#32-download-install-and-setup) · [3.3 The Nightly](#33-the-wolvenkit-nightly) · [3.4 ELI5 walkthrough](#34-full-install-walkthrough-eli5) · [3.5 ELI5: Prep your computer](#35-eli5-full-prep-for-mod-development) · [3.6 ELI5: Configure tools](#36-eli5-configure-modding-tools) · [3.7 ELI5: Validate functionality](#37-eli5-validate-functionality) · [3.8 Creating a Mod](#38-creating-a-mod) · [3.9 Troubleshooting](#39-troubleshooting-wolvenkit-install) · [3.10 Uninstall](#310-uninstall) · [3.11 Full WolvenKit wiki index](#311-full-wolvenkit-wiki-index)
- [Part 4: The Wider Modding Ecosystem](#part-4-the-wider-modding-ecosystem) — [4.1 Modding tools map](#41-modding-tools-map) · [4.2 The game directory](#42-the-cyberpunk-2077-game-directory) · [4.3 TweakXL: How to YAML](#43-tweakxl-how-to-yaml-tweak-modding-basics) · [4.4 Analysing other mods](#44-analysing-other-mods) · [4.5 CET essentials](#45-cyber-engine-tweaks-essentials) · [4.6 CET wiki index](#46-cyber-engine-tweaks-wiki-index) · [4.7 For AI agents: live documentation access](#47-for-ai-agents-live-documentation-access)

---

# Part 1: WolvenKit — GitHub Organization

> **Source:** https://github.com/WolvenKit
> **Page title:** RED Modding tools · GitHub
> *Note: GitHub's dynamic elements (commit-activity graphs, live sortable tables, etc.) could not be captured; this is the static content as fetched.*

## Overview

**WolvenKit** is a GitHub organization ("RED Modding tools") that hosts the WolvenKit community mod editor/creator for REDengine games (Cyberpunk 2077, The Witcher 3) and related modding tools.

## Pinned repositories

| Repository | Description | Language | Stars | Forks |
|---|---|---|---|---|
| [WolvenKit](https://github.com/WolvenKit/WolvenKit) | Community Mod editor/creator for REDengine games. | C# | 1.2k | 201 |
| [WolvenKit-nightly-releases](https://github.com/WolvenKit/WolvenKit-nightly-releases) | Provides WolvenKit nightly releases. | — | 42 | — |
| [WolvenKit-7](https://github.com/WolvenKit/WolvenKit-7) | WolvenKit for Witcher 3 | C# | 103 | 15 |
| [Cyberpunk-Substance-Resources](https://github.com/WolvenKit/Cyberpunk-Substance-Resources) | Collection of resources for Substance to streamline Cyberpunk 2077 multilayered assets | GLSL | 19 | 1 |
| [Cyberpunk-Blender-add-on](https://github.com/WolvenKit/Cyberpunk-Blender-add-on) | The Cyberpunk add-on for Blender bridges complex game assets with Blender. | Python | 146 | 29 |
| [WolvenKit.Installer](https://github.com/WolvenKit/WolvenKit.Installer) | A simple and standalone app for managing (installing, updating, removing) different WolvenKit versions similar to the Visual Studio Installer app. | C# | 11 | 1 |

## Repositories (showing 10 of 36)

### [WolvenKit-nightly-releases](https://github.com/WolvenKit/WolvenKit-nightly-releases)
Provides WolvenKit nightly releases.
- ⭐ 42 stars · GPL-3.0 · 0 forks · 0 issues · 0 pull requests
- Updated: Aug 29, 2026

### [WolvenKit](https://github.com/WolvenKit/WolvenKit)
Community Mod editor/creator for REDengine games.
- C# · ⭐ 1,188 stars · GPL-3.0 · 201 forks · 296 issues (6 need help) · 31 pull requests
- Updated: Aug 29, 2026

### [Cyberpunk-Blender-add-on](https://github.com/WolvenKit/Cyberpunk-Blender-add-on)
The Cyberpunk add-on for Blender bridges complex game assets with Blender.
- Python · ⭐ 146 stars · 29 forks · 14 issues (1 good first issue) · 3 pull requests
- Updated: Jul 31, 2026

### [homepage](https://github.com/WolvenKit/homepage)
Websito
- Svelte · ⭐ 0 stars · 1 fork · 0 issues · 0 pull requests
- Updated: Jul 29, 2026

### [Wolvenkit-Resources](https://github.com/WolvenKit/Wolvenkit-Resources)
Resource depot for Wolvenkit.
- JavaScript · ⭐ 4 stars · 10 forks · 2 issues · 2 pull requests
- Updated: Jul 25, 2026

### [gitbook-debug-guide](https://github.com/WolvenKit/gitbook-debug-guide)
A guiding system as an Integration in Gitbook.
- TypeScript · ⭐ 0 stars · MIT · 1 fork · 0 issues · 0 pull requests
- Updated: Apr 8, 2026

### [lizzyfuzzy](https://github.com/WolvenKit/lizzyfuzzy)
- TypeScript · ⭐ 3 stars · 1 fork
- Updated: Jan 25, 2026

### [WolvenKit-7-nightly](https://github.com/WolvenKit/WolvenKit-7-nightly)
WolvenKit-7 (The Witcher 3) nightly releases.
- ⭐ 5 stars · MIT · 0 forks · 0 issues · 0 pull requests
- Updated: Dec 28, 2025

### [WolvenKit-7](https://github.com/WolvenKit/WolvenKit-7)
WolvenKit for Witcher 3
- C# · ⭐ 103 stars · GPL-3.0 · 15 forks · 17 issues · 2 pull requests
- Updated: Dec 28, 2025

### [kraken](https://github.com/WolvenKit/kraken)
- C++ · ⭐ 3 stars · 6 forks · 0 issues · 1 pull request
- Updated: Nov 12, 2025

**View all:** [All 36 repositories](https://github.com/orgs/WolvenKit/repositories?type=all)

## People

Organization members (14): [synnfynn](https://github.com/synnfynn), [dragonzkiller](https://github.com/dragonzkiller), [avail](https://github.com/avail), [flibdev](https://github.com/flibdev), [MythicManiac](https://github.com/MythicManiac), [SirBitesalot](https://github.com/SirBitesalot), [Akiway](https://github.com/Akiway), [imminaa](https://github.com/imminaa), [kpracuk](https://github.com/kpracuk), [Moonded](https://github.com/Moonded), [rfuzzo](https://github.com/rfuzzo), [WSSDude](https://github.com/WSSDude), [YigsoftMark](https://github.com/YigsoftMark), [misterchedda](https://github.com/misterchedda)

## Top languages across the org

C# · TypeScript · C++ · Python · Lua

---

# Part 2: Getting Started: Making Mods

> **Source:** https://wiki.redmodding.org/cyberpunk-2077-modding/modding-guides/getting-started-making-mods
> **Wiki:** Cyberpunk 2077 Modding (wiki.redmodding.org) — *note: this page is also available natively as [Markdown](https://wiki.redmodding.org/cyberpunk-2077-modding/modding-guides/getting-started-making-mods.md)*

## Summary

**Created:** Jul 18 2024 by [mana vortex] — **Last documented update:** Jul 18 2024 by [mana vortex]

This page is for people who are just getting started.

## How do I start?

First of all, you are welcome to join us on the [REDmodding Discord](https://discord.gg/redmodding) – it's not mandatory, though.

But before you can call yourself a modder, you must master an important skill:

![Fuck around and find out](https://wiki.redmodding.org/cyberpunk-2077-modding/~gitbook/image?url=https%3A%2F%2F1427525421-files.gitbook.io%2F%7E%2Ffiles%2Fv0%2Fb%2Fgitbook-x-prod.appspot.com%2Fo%2Fspaces%252F4gzcGtLrr90pVjAWVdTc%252Fuploads%252Fgit-blob-b8c894af95c5416522a82a099a0a5c53e9fa0cdd%252Ffuck_around_and_find_out.png%3Falt%3Dmedia&width=768&dpr=3&quality=100&sign=f2d6878624bcc00a3be74442f30bae61&sv=3)

> Fuck around and find out

If there are mods that already do what you want, you can [analyze them](https://wiki.redmodding.org/cyberpunk-2077-modding/modding-guides/analysing-other-mods) and try to change what they do. You will **break** them — that's a normal part of the modding experience. Just make sure to keep a working back-up.

### Is that allowed?

The short answer: **Yes**, you are allowed. CDPR says so.

Never forget that **somebody made that mod**. Another person poured time and creativity in the thing you're holding – treat it respectfully.

**Always give credit where credit is due** and **don't be a jerk.**

### The long answer

Every mod is **a change of CDPR's product**. We have their [**permission**](https://www.cdprojektred.com/en/fan-content) to do that:

> We're happy for you to make mods for our games (i.e. software that modifies or works with our games – e.g. changing the UI or adding new mechanics) so long as it doesn't breach the relevant game's EULA (e.g. no cheating – this is especially important for GWENT!). If you want to make a mod for another game or service using our content, or make the mod a standalone product, ask us in advance via legal@cdprojektred.com (we just don't want the next Soulkiller virus).

But how about intellectual property?

From the [Fan Content guidelines](https://www.cdprojektred.com/en/fan-content):

> So, we kindly ask that you give us from the moment of creation of your fan content a **non-exclusive**, permanent, irrevocable, worldwide, sub-licensable, royalty-free licence to use, modify, reproduce, create derivative works from, distribute, exploit, transmit, perform and communicate your fan content in connection with our games. From our side, rest assured that if your creation stands out we will do our best to reach out, have a chat and grant you appropriate recognition.

"We kindly ask" means "you have to". And guess what? CDPR really like open source, so we're surfing on their ticket.

## What tools do I need?

Giving you a straight answer would be too easy: that depends on the type of mod you want to make.

That said you can see some recommendations for tooling here: [Modding Tools](https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-creators-theory/modding-tools)

## Mod Types

### Changing game item stats

**The bad news:** No cool Wolvenkit magic for you – you can use it to look up stuff, though.
**The good news:** You only need a text editor!

#### Where do I go from here?

1. Start with [How to YAML: Tweak modding basics](https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-creators-theory/core-mods-explained/tweakxl/tweakxl-changing-game-records/how-to-yaml-tweak-modding-basics)
2. After completing the guide, you know everything to explore the [TweakDB: Game database](https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-creators-theory/tweaks/tweaks) on your own

### Cars

**The bad news:** Making cars is a long and involved process.
**The good news:** We have a detailed guide, and after doing this, you will have covered all the basics.

#### Where do I go from here?

Everything you need to know is explained in [Boe6's Guide: basic car from A to Z](https://wiki.redmodding.org/cyberpunk-2077-modding/modding-guides/vehicles/boe6s-guide-new-car-from-a-to-z)

### Anything 3d: Gear, body parts and chrome

**The bad news:** 3d editing is scary and has a steep learning curve.
**The good news:** We have step-by-step guides for almost everything

#### Where do I go from here?

Start by installing Wolvenkit and the required tools. There's a full walkthrough in the red wiki: [Download, Install and Setup](https://wiki.redmodding.org/wolvenkit/getting-started/download)

You can now fuck around and find out on your own. If you feel overwhelmed, I recommend the following guides (in that order):

1. [Recolours and Refits](https://wiki.redmodding.org/cyberpunk-2077-modding/modding-guides/items-equipment/recolours-and-refits) will show you the process and the workflows
2. [Adding new items](https://wiki.redmodding.org/cyberpunk-2077-modding/modding-guides/items-equipment/adding-new-items) shows you how to add game items. You can use the results of step 1 as a base.

### Anything NPC

**The bad news:** There are a lot of NPCs, and their files are pretty convoluted
**The good news:** We have guides for almost everything. They are occasionally confused, though.

#### Where do I go from here?

You can check out the [V & NPCs](https://wiki.redmodding.org/cyberpunk-2077-modding/modding-guides/npcs) section. If you feel lost or need a mod to fuck around and find out with, take the example project from the [NPV: Creating a custom NPC](https://wiki.redmodding.org/cyberpunk-2077-modding/modding-guides/npcs/npv-v-as-custom-npc/npv-creating-a-custom-npc) (but ignore everything about making a custom head).

Otherwise, you can take a look at these guides:

1. [AMM: Custom NPCs](https://wiki.redmodding.org/cyberpunk-2077-modding/modding-guides/npcs/amm-custom-npcs)
2. [For NPCs - Change Appearances](https://wiki.redmodding.org/cyberpunk-2077-modding/modding-guides/npcs/appearances-change-the-looks)

## Synopsis

Go forth and create mods! If you found any of our tutorials useful, maybe put a link in your mod description? See you around!

![Yer a modder](https://wiki.redmodding.org/cyberpunk-2077-modding/~gitbook/image?url=https%3A%2F%2F1427525421-files.gitbook.io%2F%7E%2Ffiles%2Fv0%2Fb%2Fgitbook-x-prod.appspot.com%2Fo%2Fspaces%252F4gzcGtLrr90pVjAWVdTc%252Fuploads%252Fgit-blob-3b5a83a7be0c55ac2a952e64e31ded22c9901def%252Fyer_a_modder.png%3Falt%3Dmedia&width=768&dpr=3&quality=100&sign=5bb9ff12ea626b1cbea1969909dc577b&sv=3)

---
*Previous: [Tweaks: Vehicles](https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-creators-theory/tweaks/tweaks-vehicles) · Next: [Analysing other mods](https://wiki.redmodding.org/cyberpunk-2077-modding/modding-guides/analysing-other-mods)*

---

# Part 3: WolvenKit Wiki — Getting Started

> **Source:** https://wiki.redmodding.org/wolvenkit — WolvenKit's own documentation space (the "red wiki")
> All ten Getting Started pages, fetched & converted 2026-09-01. Screenshots are omitted here — the wiki pages have them; hint boxes are rendered as blockquotes. Any page of this wiki can be fetched natively as Markdown by appending `.md` to its URL; the complete page index is in [3.11](#311-full-wolvenkit-wiki-index).

## 3.1 Home — What is WolvenKit?

> **Page:** https://wiki.redmodding.org/wolvenkit/readme

> 💡 This wiki — and Wolvenkit — are community-driven open source projects! You can contribute by [editing the wiki](https://app.gitbook.com/invite/-MP5ijqI11FeeX7c8-N8/H70HZBOeUulIpkQnBLK7), contributing to the [source code](https://github.com/WolvenKit/Wolvenkit), or on [Discord](https://discord.gg/redmodding)!

WolvenKit is an open-source modding tool for **Cyberpunk 2077** and **The Witcher 3: Wild Hunt**. The vision: a standalone software which can read and write all REDengine file formats, simplify and accelerate modding workflows, and help you create great mods for great games.

Current development focus is REDengine 4 with Cyberpunk 2077.

After [installing Wolvenkit](https://github.com/WolvenKit/Wolvenkit/releases), you can…

- … dive right in and start **[creating a mod](https://wiki.redmodding.org/wolvenkit/getting-started/creating-a-mod)** *(→ 3.8)*
- … read more about the software on the **[Overview](https://wiki.redmodding.org/wolvenkit/features/overview)** page
- … check out what's new in the **[Release Notes](https://wiki.redmodding.org/wolvenkit/features/release-notes)**
- … learn about The Witcher 3 support on the **[REDengine 3](https://wiki.redmodding.org/redengine3-research/)** or **[Legacy WolvenKit](https://wiki.redmodding.org/legacy-wolvenkit/)** wikis
- … find modding guides and know-how on the dedicated **[Cyberpunk 2077 Modding Wiki](https://wiki.redmodding.org/cyberpunk-2077-modding/)** *(→ Part 2 of this document)*

… or join on [Discord](https://discord.gg/redmodding).

**Websites & Community:** https://github.com/WolvenKit/WolvenKit · https://discord.gg/Epkq79kd96 · https://redmodding.org

## 3.2 Download, Install and Setup

> **Page:** https://wiki.redmodding.org/wolvenkit/getting-started/download
> Published October 22 2020 by @JJTurtle · Last documented update April 20 2025 by @reihera

> 💡 There is a [Full Install Walkthrough (ELI5)](https://wiki.redmodding.org/wolvenkit/getting-started/eli5-getting-started) *(→ 3.4)* for the computer-shy. There's also a guide to [set up the modding tools](https://wiki.redmodding.org/wolvenkit/getting-started/eli5-getting-started/configure-modding-tools) *(→ 3.6)*.

### TL;DR

1. Install REDMod and .NET from the Prerequisites section below
2. Download `Wolvenkit-X.X.X.zip` from github ([stable](https://github.com/WolvenKit/Wolvenkit/releases) | [nightly](https://github.com/WolvenKit/WolvenKit-nightly-releases/releases/))
3. Extract it to a folder of your choice
4. Run it and do the initial configuration (see "First Launch" below)
5. Optional: proceed to [set up the modding tools](https://wiki.redmodding.org/wolvenkit/getting-started/eli5-getting-started/configure-modding-tools)

### Prerequisites

- Windows 10/11 (64-bit) or a Linux build of your choice
- [REDMod](https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-users/users-modding-cyberpunk-2077/redmod#installation) (Cyberpunk's modding framework)
- For older WKit versions: [Microsoft .NET 6](https://dotnet.microsoft.com/en-us/download/dotnet/6.0) (versions <= 8.7.1)
- For current WKit: the most recent [Microsoft .NET](https://dotnet.microsoft.com/en-us/download) (confirmed working with [.NET 8](https://dotnet.microsoft.com/en-us/download/dotnet/8.0) and Wolvenkit 8.13)

> ✅ Wolvenkit is mostly developed and used on Windows — if you're on Linux, "you should know what we're doing, and this guide isn't for you." *(Unrelated: the team is looking for a Linux nerd to keep things compatible!)*

**Downloading .NET:** download and install the **runtime**, not the SDK (the SDK is for .NET developers).

### Downloading Wolvenkit

Download from any of these (if uncertain, use Nexus):

- **Stable (GitHub):** https://github.com/WolvenKit/Wolvenkit/releases
- **Nexus:** https://www.nexusmods.com/cyberpunk2077/mods/2201
- **Nightly:** https://github.com/WolvenKit/WolvenKit-nightly-releases/releases

> 💡 GitHub is the best way to stay up-to-date — this is where development happens. One of the developers downloads the stable version from GitHub to put it on Nexus, so you can get it from there as well.

**What's a "Nightly" and do I want it?** The Nightly is a build of the latest development stand, created automatically every night via pipeline. It contains features being worked on, but risks bugs. Usually you want the **stable** version, unless you want to try new features, help with testing, "or generally like to live dangerously." *(More: 3.3.)*

### Which version do I want?

If you're on Nexus, you can only get the portable (default) version. GitHub offers:

| Download option | What is it? |
|---|---|
| `Wolvenkit-X.X.X.zip` — **You want this** | **Default** — the portable version: download and extract, then start via Wolvenkit.exe |
| `Wolvenkit.Console-X.X.X.zip` | Command Line Interface (CLI): not the same as regular Wolvenkit. Formerly CP2077tools, becoming increasingly obsolete. Used by other applications to "talk" to Wolvenkit, e.g. [MLSetupBuilder](https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-creators-theory/modding-tools/mlsetup-builder) |
| `Wolvenkit.ConsoleLinux-X.X.X.zip` | As above, but on Linux. Usually not needed. |
| `WolvenkitSetup-X.X.X.zip` | The **installer**; runs a setup and lets you pick a folder. *(Had issues as of December 2024.)* |
| Source code (zip/tar.gz) | Snapshot of the source for the release. Not for non-programmers. |

### Installing

WolvenKit is not technically installed — extract the downloaded file into a folder and it runs as a [portable application](https://en.wikipedia.org/wiki/Portable_application). When updating, overwrite the existing files; no need to delete old files unless you hit weird problems.

Settings are saved in `C:\Users\yourUserName\AppData\Roaming\REDModding\WolvenKit`.

> 💡 This guide assumes these install folders (others work, the guide just assumes these):
> - Wolvenkit: `C:\Cyberpunk2077Mod\Wolvenkit`
> - Wolvenkit Console (optional): `C:\Cyberpunk2077Mod\Wolvenkit.CLI`

**Making the folder & extracting (summary):** create `C:\Cyberpunk2077Mod` in the root of C:, drag the WolvenKit.zip there, and "Extract All". *(The wiki has step-by-step screenshots.)*

### For Linux Users

> ⚠️ "Linux compatibility works off of a combination of throwing things at the wall and dark magic. As such, we cannot guarantee stability when using Linux."

1. Download the `WolvenKit-x.x.x.zip` (NOT the Linux version) from [stable](https://github.com/WolvenKit/WolvenKit/releases/latest) or [nightly](https://github.com/WolvenKit/WolvenKit-nightly-releases/releases/latest), "depending on how much you want to gamble."
2. Extract wherever you want.
3. Find `WolvenKit.exe`, copy its path.
4. Open Steam → Library → Games menu → "Add a Non-Steam Game to My Library", browse to the path, select `WolvenKit.exe`, add it.
5. Right-click WolvenKit in the library → Properties → Compatibility → force "Proton Hotfix".
6. On first launch it asks for the path to Cyberpunk2077.exe: `~/.steam/steam/steamapps/common/Cyberpunk 2077/bin/x64/Cyberpunk2077.exe`
7. Once Wolvenkit starts, go to Settings and add `Z:\` in front of Cyberpunk's file path so the mod browser works.

> 💡 Experienced Linux users can alternatively install Proton-GE system-wide and register it via `binfmt` as the default handler for Windows executables (replacing Wine). The wiki details the `binfmt.d` config steps (`:DOSWin:M::MZ::/usr/bin/proton-ge:` + `sudo systemctl restart systemd-binfmt`); sometimes you also need `chmod +x WolvenKit.exe`.

**Known Linux issues:** mesh preview does not work; font is not loaded correctly; launch splash is not transparent on Stable.

### Optional: removing old versions / extracting / shortcut

- Delete old files in `C:\Cyberpunk2077Mod\WolvenKit` (and `.CLI`) before extracting a new release so cached/orphaned files can't corrupt the update.
- Extract `Wolvenkit-X.X.X.zip` → `C:\Cyberpunk2077Mod\WolvenKit`; optionally `Wolvenkit.Console-X.X.X.zip` → `C:\Cyberpunk2077Mod\WolvenKit.CLI`.
- Optional: right-click `WolvenKit.exe` → Create Shortcut → "Pin to Start Menu".

### First Launch — TL;DR

> 💡 Full instructions: [ELI5: Configure modding tools](https://wiki.redmodding.org/wolvenkit/getting-started/eli5-getting-started/configure-modding-tools) *(→ 3.6)*. Option explanations: [Settings](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/settings) page.

On first launch, a welcome form asks for your preferences. Recommended: set the path to your game files immediately.

- The **Game Executable Path (.exe)** is the location of `Cyberpunk2077.exe` (enter manually or browse).
- The **Depot Path** is where WolvenKit keeps extracted Cyberpunk assets required for regular operation.

## 3.3 The Wolvenkit Nightly

> **Page:** https://wiki.redmodding.org/wolvenkit/getting-started/download/the-wolvenkit-nightly

The **Nightly** is [Wolvenkit's alpha/beta version](https://github.com/WolvenKit/WolvenKit-nightly-releases/releases), built every day when the code changes ("traditionally during the night, but this is Cyber**PUNK**"), so you always have the latest features.

Naturally it has more bugs than stable — "but you should use it regardless, because **we need help** catching those bugs."

> ✅ Keep the [latest stable release](https://github.com/WolvenKit/WolvenKit/releases) installed as well — that's how you check whether a bug is a regression (see below).

**Install:** download the portable version, extract into a separate folder (e.g. `C:\Cyberpunk2077Mod\Wolvenkit_Nightly`), start it. Done.

**Reporting bugs:**

> ✅ Before reporting: be on the [latest Nightly](https://github.com/WolvenKit/WolvenKit-nightly-releases/releases) and have a way to **reliably reproduce** the bug. "We need to watch it in action, or we can't fix it."

1. *Is it a regression?* Double-check the bug in your **stable install**. Works there but not in the Nightly → regression (something that got broken). Broken in both → new bug.
2. Go to the Issues section of [Wolvenkit's GitHub](https://github.com/WolvenKit/WolvenKit/issues) (needs a GitHub or Google account)
3. Click "New issue", pick the type (probably "bug report")
4. Describe the bug, including:
   1. Your Nightly version (date is okay)
   2. Is it a regression? (does it also happen in latest stable?)
   3. The files needed to reproduce, or their paths if vanilla
   4. An itemized list of steps to make the bug happen

## 3.4 Full install walkthrough (ELI5)

> **Page:** https://wiki.redmodding.org/wolvenkit/getting-started/eli5-getting-started
> Created by @JJTurtle · Published October 22 2022 · Updated Jul 30 2023 by mana vortex

This guide is for the beginning modder who wants step-by-step instructions for fully installing and configuring their modding tools and asset depot. It centralizes modding applications, assets, and related resources.

**Requirements:** [Download Wolvenkit](https://wiki.redmodding.org/wolvenkit/getting-started/download) *(→ 3.2)*

> 🔥 If any step fails, **STOP immediately** — fix it or ask on Discord. Some recommendations may be outdated by the time you read this; use your best judgement and play around!

**Prerequisites:**

1. Hard disk space for the Depot:
   - **regular operations**: <5 GB is enough
   - **extracting materials and meshes**: at least 15 GB
   - optional **full asset depot**: 75+ GB (if you're reading this guide, you won't need that)
2. Optional but recommended: basic computer literacy (open a command prompt, extract a zip, install an app, find and move files).

**The walkthrough order:**

1. Install Wolvenkit *(→ 3.2)*
2. [General prep work](https://wiki.redmodding.org/wolvenkit/getting-started/eli5-getting-started/prep-your-computer) *(→ 3.5)*
3. [Configure Wolvenkit and its plugins](https://wiki.redmodding.org/wolvenkit/getting-started/eli5-getting-started/configure-modding-tools) *(→ 3.6)*
4. Unbundle the game assets you need — [The Wolvenkit Depot](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/usage/create-depot)
5. Validate everything by creating a tiny mod — [ELI5: Validate Functionality](https://wiki.redmodding.org/wolvenkit/getting-started/eli5-getting-started/validate-functionality) *(→ 3.7)* …or skip ahead to the [modding wiki](https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-creators/modding-guides).

## 3.5 ELI5: Full Prep for Mod Development

> **Page:** https://wiki.redmodding.org/wolvenkit/getting-started/eli5-getting-started/prep-your-computer
> Created by @JJTurtle · Published October 22 2022 · Updated Jul 30 2023 by mana vortex

> 💡 Optional — most guides tell you what programs you need anyway. For the computer-shy: read this; otherwise skip to [configuration](https://wiki.redmodding.org/wolvenkit/getting-started/eli5-getting-started/configure-modding-tools).

### Logistics: creating the folder structure

> 💡 A **suggestion** — "we're not your real mom." But these paths are used throughout the ELI5 guide:

- [ ] Asset Depot — `C:\Cyberpunk2077Mod\WolvenkitDepot\`
- [ ] Guides and misc notes — `C:\Cyberpunk2077Mod\Guides\`
- [ ] Modding projects — `C:\Cyberpunk2077Mod\Projects\`
- [ ] WolvenKit application — `C:\Cyberpunk2077Mod\WolvenKit\`
- [ ] WolvenKit.CLI (console) — `C:\Cyberpunk2077Mod\WolvenKit.CLI\`

Recommended: pin the CyberPunk2077Mod folder to File Explorer's Quick Access.

### Install Wolvenkit

If you haven't, [install Wolvenkit](https://wiki.redmodding.org/wolvenkit/getting-started/download) now. Default game install locations:

| Store | Default path |
|---|---|
| Steam | `C:\Program Files (x86)\Steam\steamapps\common\Cyberpunk 2077` |
| Epic | `C:\Program Files (x86)\Epic Games\Epic Games\Cyberpunk 2077` |
| GOG | `C:\Program Files (x86)\GOG Galaxy\Games\Cyberpunk 2077` |

### Optional: enable long path names

Prevents problems with too-long path names. Won't hurt under any circumstances.

1. Run PowerShell as administrator
2. Paste and enter:
   > `New-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Control\FileSystem" -Name "LongPathsEnabled" -Value 1 -PropertyType DWORD -Force`
3. Then enable the policy (Windows Home needs Group Policy installed first — the wiki's detailed guide walks through `gpedit.msc` → Computer Configuration > Administrative Templates > System > Filesystem → Enable Win32 long paths), and reboot.

*(The wiki's collapsed section has all steps with screenshots.)*

### Install Microsoft .NET

Should already be done as part of [Wolvenkit's install instructions](https://wiki.redmodding.org/wolvenkit/getting-started/download) — required.

### Enable REDMod

Redmod is CDPR's entry point for mods. Full instructions: [REDMod installation](https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-users/users-modding-cyberpunk-2077/redmod#installation).

### Utilities

**Text editing — [Notepad++](https://notepad-plus-plus.org/downloads/):** saves pain later; its JSON Viewer plugin is extremely useful for pretty-printing collapsed JSON.

**Blender and the Wolvenkit Blender IO Suite** (needed for editing 3d models; the wiki has beginner tutorials):

| Component | Version (as of this page) |
|---|---|
| Blender | [5.0](https://www.blender.org/download/) |
| Plugin (Cyberpunk-Blender-add-on) | [2.0.0](https://github.com/WolvenKit/Cyberpunk-Blender-add-on/releases/tag/1.8.0) |
| Wolvenkit | >= 8.18.1 — [stable](https://github.com/WolvenKit/WolvenKit/releases/tag/8.15.0) | [nightly](https://github.com/WolvenKit/WolvenKit-nightly-releases/releases) |

*(Note: the version table on the wiki page is partially inconsistent — the plugin link says 1.8.0 while the column says 2.0.0. Check the add-on's releases page for the current pairing.)*

**Image editing** (pick whatever you're comfortable with):

- [Paint.net](https://www.getpaint.net/download.html) — free, perfect for beginners
- [photopea.com](https://www.photopea.com) — "Photoshop, but it's free and it runs in your browser"
- [GIMP](https://www.gimp.org/downloads/) — free, open-source

Optional: pin Blender, GIMP, and Notepad++ to the Start Menu.

## 3.6 ELI5: Configure modding tools

> **Page:** https://wiki.redmodding.org/wolvenkit/getting-started/eli5-getting-started/configure-modding-tools

**Brief:** configure WolvenKit and MLSetupBuilder, and make sure the Asset Browser loads the game's assets.

> ⚠️ If you didn't use the recommended folder structure from 3.5, use whatever path WolvenKit fills in automatically; your screens won't match the wiki's screenshots.

### Configuring Wolvenkit

If already configured during install (First Launch steps, 3.2), nothing to do. Otherwise configure **Game Executable Path** and (optionally) **Depot Path** — via the first-launch form or the [settings page](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/settings).

### Installing Plugins

1. In Wolvenkit, click on **Home**
2. Click on **Plugins**
3. REDMod should already be installed; if not, follow the [REDMod installation](https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-users/users-modding-cyberpunk-2077/redmod#installation) instructions
4. For every other plugin, click `Install` or `Update`
5. Now you can configure [MLSetupBuilder](https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-creators-theory/modding-tools/mlsetup-builder) (optional at this time, but the plugin isn't fully usable unconfigured)

> 💡 If you followed the setup exactly, the paths for MLSB are:
> - uncook folder: `C:\Cyberpunk2077Mod\Depot`
> - WolvenKit-CLI executable: `C:\Cyberpunk2077Mod\WolvenKit.CLI\WolvenKit.CLI.exe`

### Testing

1. Click **Continue to Editor**
2. Open the **Asset Browser**
3. After several seconds, a success notification appears and the asset folder structure shows on the left — WolvenKit can access the Cyberpunk archive.

Congratulations — everything works! Good time to [create a depot](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/usage/create-depot), or move on to validation *(→ 3.7)*.

> 💡 Before you can do anything with files, you need to create a Wolvenkit project.

## 3.7 ELI5: Validate Functionality

> **Page:** https://wiki.redmodding.org/wolvenkit/getting-started/eli5-getting-started/validate-functionality

**Brief:** validate the modding tools by building your first mod — recoloring Judy's tank top from green leather to orange spandex.

**Learning objectives:** how file types relate; identifying clothing assets; creating/adding assets to projects; searching the Asset Browser; the Project Explorer; reading the log; archive vs. raw folders; the File Editor; JSON round-trips; opening files into plugins; the Import/Export tool; installing a REDmod-type mod; the WolvenKit Mod Manager.

**Overview:**

1. Use the name of the game item to find the asset files in WolvenKit
2. Find all the asset files for the item
3. Create the GLB and DDS files for MLSetupBuilder models
4. Open an asset in MLSetupBuilder and change its color from green to orange
5. Import the edited asset back into your project
6. Install the mod
7. "Party like it's 2077 in your new orange tank"

> 💡 Some steps are unnecessary, but it's important to see how an in-game item traces its whole chain:
> - the item name → the **ENT** file
> - ENT → the **APP** file
> - APP → the **MESH** file
> - MESH → the **MLMASK** and **MLSETUP** files
> - MLSETUP → the **MLTEMPLATE**; MLMASK → the **DDS** files; DDS → the **XBM** file
>
> Understanding this topology helps all future mod development.

> 🔥 These steps get confusing. Remember: we're using the entity file **tshirt_08_old_02_w.ent** to find the material layer file **t1_080__leather_croc.mlsetup**.

### Steps

1. Uninstall all mods except Material and Texture Override (avoid conflicts) — e.g. disable them in Vortex.
2. Launch the game with a woman character (a new one must play up to the scav hunt with Jackie before you can change clothes).
3. Once you can change clothes, run the CET console command `Game.AddToInventory("Items.TShirt_08_old_02",1)` — this gives Judy's Tank.
4. Wear the shirt, screenshot it (this is your "before" reference), save the game, exit.
5. The shirt is the **Secondhand Knotted Tank**, an **Inner Torso** item.
6. Find the asset name on Fandom's Cyberpunk clothing page: <https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Clothing#Inner_Torso> (adding `#Inner_Torso`/`#Legs`/`#Blade` etc. to the URL jumps to the item category on all such pages).
7. Launch WolvenKit, create a project: name `judys_orange_tank`, location `C:\Cyberpunk2077Mod\Projects`
8. Menu → View → Reset Layout (so your screen matches the guide)
9. Asset Browser: search `tshirt_08_old_02`, then delete characters from the end until the entity (ENT) file shows up
10. Right-click `t1_tshirt_08.ent` → open **without** adding to the project (opens in File Editor, not Project Explorer)
11. Expand `appearance` and find the full asset name. Note the postfix system: appearances ending in `w` = woman; Cyberpunk uses postfixes **m, ma, mb, mf, w, wa, wb, wf** for gender and body type (a = average, b/f = big/fat; there are others).
12. Expand appearance 7 for `tshirt_08_old_02_w`; click the blue button on `appearanceResource` to open the APP file (without adding to project)
13. In the .app file, expand `appearances` → `old_02_w` → its `components`. The component is named `tank__judy`; its **meshAppearance** is `leather_croc`, with the mesh file listed next to it. Click the **yellow button** on the mesh file to add it to your project (only project files show in Import/Export).
14. In Project Explorer, open the mesh in the File Editor. Expand `localMaterialBuffer` > `Materials` > `leather_croc` > `values` > `0` and `1`. `[0]` contains the **.mlsetup** — click the yellow button to add it to your project.
15. Right-click the mlsetup file:
    - **With the MLSB Wolvenkit plugin:** select "Open in MlSetupBuilder"
    - **Without the plugin:** export the mlsetup to JSON (right-click → export), then right-click the JSON in your raw folder, hold `SHIFT` for the context menu, "Copy absolute path", and paste it into MLSetupBuilder
16. In MLSetupBuilder: dismiss the Welcome popup
17. **Important:** click the **Import** button in the MLSetup preview panel (do not skip)
18. The material layers load but not the model — open **Library** to bring up the models frame (on newer MLSB versions the Models Library button is at the top). *(If all layers say "(null null) unused", you haven't imported the mlsetup correctly.)*
19. Search the mesh name from step 13, select it. You'll see "The searched file does not exist" — OK — then let MLSB **uncook** the file (click Yes)
20. This takes a minute or two (watch the console log)
21. Click the refresh button — the model loads and the multilayers display. *(As of MLSetupBuilder 1.6.8 the model only highlights the affected region; full material preview was planned for 1.6.9.)*
22. Change material: select the `leather_croc` layer → **Material** dropdown → search "spandex" → pick `spandex_clean_02_30`
    > A MultilayerMask supports 20 layers; computers count from 0. The number in a layer's name is its mask layer.
23. **Normals / Metal Out / Rough In / Rough Out** define light interaction:
    - **Normals**: intensity of the [normal map](https://wiki.redmodding.org/cyberpunk-2077-modding/modding-guides/textures-and-luts/self-made-normal-maps)
    - **Metal Out**: outside of the material as diffuse with white dielectric coating (0.0) or metallic (1.0)
    - **Rough In/Out**: surface roughness, 0.0 = completely smooth, 1.0 = completely rough
24. Set Normals to `1.66`, Metal and Rough Inside to null, Rough Outside to `0.3333,0.6666`
25. In the color grid select orange → **Apply Edits** (the layer text updates). Set Opacity to 1.0 — the first layer does not allow transparency.
26. `Export` (`Ctrl+E`) → overwrite the file (no need to keep a copy of the original — you can re-create it by re-exporting from step 16)
27. Back in WolvenKit, right-click the JSON → convert it back to mlsetup
28. The MLSetup is imported (check the log for a success message)
29. **Install the mod** via the Install-and-Launch toolbar button. *(You can also pack as REDmod — that button is hidden by default, enable it in settings; "as pretty much everyone defaults to the vanilla format, we're going to do the same.")* This will:
    1. pack your mod to the `packed` folder in your project directory
    2. install the created .archive to `Cyberpunk 2077\archive\pc\mod`
    3. launch the game for you
30. Load the save from step 4 — the tank is now orange spandex instead of green leather.
31. Congratulations — WolvenKit is deployed and set up correctly. Happy modding!

## 3.8 Creating a Mod

> **Page:** https://wiki.redmodding.org/wolvenkit/getting-started/creating-a-mod

**Purpose:** create an example project to get up to speed with WolvenKit's features and workflows — a texture replacement mod, step by step.

> 💡 A more detailed version of a similar exercise: ELI5: Validate Functionality *(→ 3.7)*. There's also a [video demonstration](https://www.youtube.com/watch?v=agqu_w88bZs) of this guide. Modding guides and know-how live in the [Cyberpunk 2077 Modding Wiki](https://wiki.redmodding.org/cyberpunk-2077-modding/) *(→ Part 2)*.

Keep in mind that modding Cyberpunk 2077 can be *very challenging* — if stuck, reach out on the [Discord server](https://wiki.redmodding.org/wolvenkit/help/community).

### The general WolvenKit workflow

1. Browse and extract game files
2. Convert game files to common formats that can be modified
3. Modify the file, often with an external application
4. Convert the common format file back to game format
5. Build a mod package including the newly modified files

### Starting a project

1. Ensure WolvenKit is configured (Setup procedure, 3.2)
2. Create a new WolvenKit mod project
3. Configure the Editor using docking (View menu): make sure **Asset Browser, Project Explorer, Import/Export, Properties, and Log** windows are visible
4. Navigate to the Asset Browser

### Asset Browser

The most fundamental WolvenKit tool: browse any archive and add individual files to a local mod project. Files added from the Asset Browser go to the **archive directory** with their folder structure intact.

1. Use the breadcrumb navigator on the left
2. Navigate to `base\characters\garment\player_equipment\torso\t2_084_jacket__short_sleeves\textures\`
3. Preview files in the list panel — the **XBM** extension always represents a texture in REDengine; WolvenKit instantly previews textures and models, and the **Properties** window responds to selections
4. Select `t2_084_pma_jacket__short_sleeves_decal_d01.xbm` (or another texture, if adventurous — some are harder to verify in-game)
5. Add it to your project by **double-clicking** the file

### Projects

[WolvenKit Projects](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/usage/wolvenkit-projects) are the core of WolvenKit: each project is the "source code" of a mod. The **Project Explorer** splits files into:

- the **archive** directory — REDengine/Cyberpunk format files
- the **raw** directory — non-REDengine/generic source files

These folders are never exposed to the game inside the packed mod.

1. (Optional) Examine the new file in the Project Explorer; Properties previews local project files too (png, tga, etc.)
2. (Optional) Right-click files for the context menu with additional options

### Exporting REDengine Files

The [Import/Export tools](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/tools/tools-import-export) convert between REDengine and common formats. The **archive** and **raw** directories mirror each other: REDengine files live in *archive*, the analogous generic file in *raw*, same folder structure — you never specify import/export destinations.

1. Open Tools: Import/Export UI
2. Double-click the `t2_084_pma_jacket__short_sleeves_decal_d01.xbm` in the Export grid for advanced options
3. In **XBM Export Type**, pick **PNG**
4. Confirm (for batch exports, tick "Apply to all files of the same extension")
5. **Process Selected** — a PNG appears in the Project Explorer raw directory

### Editing Textures

The WolvenKit team doesn't teach image editing — see [Importing and editing textures](https://wiki.redmodding.org/cyberpunk-2077-modding/modding-guides/textures-and-luts/images-importing-editing-exporting) on the modding wiki. Free tools: [Krita](https://krita.org), [Paint.net](https://getpaint.net/), [GIMP](https://gimp.org/).

1. Import the PNG into an image editor
2. Make a *distinct and recognizable* change
3. Export/overwrite the PNG

### Importing REDengine Files

1. Return to the WolvenKit Editor
2. Open Tools: Import/Export UI
3. Select the PNG in the Import grid and press **Load Settings** — sets compression etc. to match the original XBM
4. **Process Selected**
5. Verify: select the XBM in Project Explorer — the Properties window previews the new texture

### Building

One-click mod building: packs all **archive directory** files into archive format and installs to the game automatically.

> 💡 After pressing **install**, the archive file goes to `Steam\steamapps\common\Cyberpunk 2077\archive\pc\mod`.

WolvenKit only supports **unbundled** files — files decompressed with the CLI *will not* pack correctly; buffers must be compressed within the main REDengine file. Files added via the Asset Browser are **always** the correct format.

1. From the Menu, select the Toolbar's Install button
2. Verify via the **Log** window
3. Launch Cyberpunk and check your first mod!

### Testing in game

Equip the outer torso item **Replica of Johnny's Samurai jacket**. Spawn code (CET console):

```
Game.AddToInventory("Items.SQ031_Samurai_Jacket",1)
```

### Final thoughts

This guide teaches the core philosophy of the modding pipeline. Everything — WolvenKit, this wiki — is built by passionate volunteers; consider getting involved on the [Discord server](https://discord.com/invite/Epkq79kd96). "Enjoy your RED Modding journey!"

## 3.9 Troubleshooting (Wolvenkit install)

> **Page:** https://wiki.redmodding.org/wolvenkit/getting-started/troubleshooting

> 💡 This page is for your **Wolvenkit install**. For game issues, see [Troubleshooting on the Cyberpunk 2077 Modding wiki](https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-users/user-guide-troubleshooting). For modding workflow issues, use the guides/search on that wiki.

> ✅ Solved a problem that isn't listed? [Edit the wiki!](https://app.gitbook.com/invite/-MP5ijqI11FeeX7c8-N8/H70HZBOeUulIpkQnBLK7) Otherwise: [Discord](https://discord.gg/redmodding) `#wolvenkit-support`, or [file an issue on GitHub](https://github.com/WolvenKit/Wolvenkit/issues) / Discord's `#wkit-bugs-and-requests`.

**Basic steps:**

- **.NET:** Wolvenkit's libraries require [.NET 6.0](https://dotnet.microsoft.com/en-us/download/dotnet/6.0) and [.NET 7.0](https://dotnet.microsoft.com/en-us/download/dotnet/7.0) — install both. *(Note: this page predates the .NET 8 guidance on the download page — when in doubt, install 6, 7 and 8.)*
- **Clean reinstall:** remove everything inside your Wolvenkit install folder, download the latest release, extract into the empty directory
- **%Appdata%:** Wolvenkit's settings (including project layout) live in `%appdata%\REDModding\WolvenKit` — maybe something there resolves the error
- **Get in touch:** [REDmodding Discord](https://discord.gg/redmodding), `#wolvenkit-support`

## 3.10 Uninstall

> **Page:** https://wiki.redmodding.org/wolvenkit/getting-started/uninstall

"Now why would you want to do that? 💔"

- **Portable version:** delete your installation folder **and** the `REDmodding` folder in `users/appdata/roaming/`
- **Installer version:** use Windows' Remove Programs/Features tool, then manually delete `users/appdata/roaming/REDmodding` to remove preferences as well

## 3.11 Full WolvenKit wiki index

> **Source:** https://wiki.redmodding.org/wolvenkit/llms.txt (the wiki's machine-readable index, fetched 2026-09-01). Any page can be fetched as Markdown by appending `.md` to the URL.

**Features:** [Overview](https://wiki.redmodding.org/wolvenkit/features/overview.md) · [Release Notes](https://wiki.redmodding.org/wolvenkit/features/release-notes.md) (8.7 latest stable · 8.6 · 8.5 · 8.4 · 8.3 · 8.2 · 0.8.0.1 · Legacy)

**Getting Started** *(all converted above):* Home · Download, Install and Setup · The Wolvenkit Nightly · Full install walkthrough (ELI5) · Prep your computer · Configure modding tools · Validate Functionality · Creating a Mod · Troubleshooting · Uninstall

**The Wolvenkit app:**
- [Home & Plugins](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/home/home-plugins.md) — which plugins exist, what they do
- [Menu](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/menu.md) · [Toolbar](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/menu/toolbar.md) · [Launch Profiles](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/menu/launch-profiles.md)
- Interface: [Wolvenkit's Interface](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/editor.md) · [Project Explorer](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/editor/project-explorer.md) · [Asset Browser](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/editor/asset-browser.md) · [Properties](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/editor/properties.md) · [File Editor](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/editor/file-editor.md) (+ [Editor Toolbar](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/editor/file-editor/editor-toolbar.md), [Difficulty Mode](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/editor/file-editor/editor-difficulty-mode.md), [Preview](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/editor/file-editor/preview.md)) · [Log](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/editor/log.md) · [Tweak Browser](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/editor/tweak-browser.md) · [LocKey Browser](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/editor/lockey-browser.md) · [Quest Editor](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/editor/quest-editor.md) · [Scene Editor](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/editor/scene-editor.md)
- Generators: [Generators](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/editor/generators.md) · [Prop generator](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/editor/generators/prop-generator.md)
- Tools: [Tools menu](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/tools.md) · [Script Manager](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/tools/script-manager.md) · [Import/Export UI](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/tools/tools-import-export.md) · [File Validation](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/file-validation.md) · [Settings](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/settings.md)
- Usage: [WolvenKit Projects](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/usage/wolvenkit-projects.md) · [The Depot](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/usage/create-depot.md) · [Search: finding files](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/usage/wolvenkit-search-finding-files.md) · [Blender Integration](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/usage/blender-integration.md) · [Scripting with wscript](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/usage/scripting-with-wscript.md) (+ [WScript API](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/usage/wscript-api-docs.md)) · [Video and Audio](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/usage/video-and-audio.md) · [Navigating Wolvenkit (shortcuts/tips)](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/usage/navigating-wolvenkit.md) · [Template System](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/usage/template-system.md) · ["Wait, it can do that?"](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/wait-it-can-do-that.md) · [Error Codes](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/error-codes.md)
- Import/Export: [explained](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/usage/import-export.md) · [as JSON](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/usage/import-export/import-export-as-json.md) · [I/O formats](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/usage/import-export/i-o-formats-for-export-import.md) · [Mesh (3d)](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/usage/import-export/models.md) · [Textures](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/usage/import-export/textures.md) · [MLMask & MLSetup](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/usage/import-export/import-export-mlmask-and-mlsetup.md) · [Sound effects](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/usage/import-export/import-export-sound-effects.md) · [Soundbanks/sparks](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/usage/import-export/import-export-sound-effects.md)

**WolvenKit Console (CLI):** [Console](https://wiki.redmodding.org/wolvenkit/wolvenkit-cli/wolvenkit-console.md) · [Usage](https://wiki.redmodding.org/wolvenkit/wolvenkit-cli/usage.md) · [Command list](https://wiki.redmodding.org/wolvenkit/wolvenkit-cli/usage/command-list.md) · [Settings](https://wiki.redmodding.org/wolvenkit/wolvenkit-cli/usage/settings.md) · [Textures (CLI)](https://wiki.redmodding.org/wolvenkit/wolvenkit-cli/usage/textures-cli.md) · [Video/audio (CLI)](https://wiki.redmodding.org/wolvenkit/wolvenkit-cli/usage/video-and-audio-files-cli.md)

**Guides & community:** [Official guided tours](https://wiki.redmodding.org/wolvenkit/guides/official.md) · [Modding with WolvenKit](https://wiki.redmodding.org/wolvenkit/modding-community.md) · [Exporting Characters to Blender](https://wiki.redmodding.org/wolvenkit/modding-community/exporting-to-blender.md) (+ [Rigs & Anims](https://wiki.redmodding.org/wolvenkit/modding-community/exporting-to-blender/exporting-rigs-and-anims.md)) · [Exporting Vehicles](https://wiki.redmodding.org/wolvenkit/modding-community/exporting-vehicles.md) · [Bug Reports](https://wiki.redmodding.org/wolvenkit/help/bug-reports.md) · [Contributing](https://wiki.redmodding.org/wolvenkit/help/contributing.md) · [Community](https://wiki.redmodding.org/wolvenkit/help/community.md) · [FAQ](https://wiki.redmodding.org/wolvenkit/help/faq.md) (+ [long file path support](https://wiki.redmodding.org/wolvenkit/help/faq/long-file-path-support.md)) · [Glossary](https://wiki.redmodding.org/wolvenkit/help/glossary.md) · [About](https://wiki.redmodding.org/wolvenkit/about.md)

---

# Part 4: The Wider Modding Ecosystem

> **Sources (fetched & converted 2026-09-01):** the Cyberpunk 2077 Modding wiki ("yellow wiki") and the Cyber Engine Tweaks wiki — the pages an AI needs to *create, fix or update* mods beyond WolvenKit asset edits and REDscript: where files install, how YAML tweak mods work, how to dissect existing mods, and CET Lua basics.

## 4.1 Modding tools map

> **Page:** https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-creators-theory/modding-tools

**RedEngine — [WolvenKit](https://wiki.redmodding.org/wolvenkit/):** "The open source CP77 lynchpin we all know and love." *(→ Part 3)*

**Text:** [Notepad++](https://notepad-plus-plus.org/) · **Hex:** [010 Editor (archived)](https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-creators-theory/modding-tools/modding-tools-archived/010-editor.md)

**3D graphics:** [Blender](https://www.blender.org/) (+ [WolvenKit Blender IO suite](https://github.com/WolvenKit/Cyberpunk-Blender-add-on), see 3.5) · [3ds Max](https://www.autodesk.com/products/3ds-max/overview) · [Maya](https://www.autodesk.com/products/maya/overview) · [Substance Painter](https://www.adobe.com/products/substance3d-painter.html) · Noesis (convert .mesh to GLB/FBX; archived)

**2D graphics:** [GIMP](https://www.gimp.org/) · [Inkscape](https://inkscape.org/) · [Krita](https://krita.org/) · [Paint.NET](https://www.getpaint.net/) (good for pre-formatting images for Inkatlas/UI) · [Photoshop](https://www.adobe.com/products/photoshop.html) · [MLSetupBuilder](https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-creators-theory/modding-tools/mlsetup-builder) (edit multilayered materials)

**Archived/legacy:** [CyberCAT savegame editor](https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-creators-theory/modding-tools/savegame-editor-cybercat.md) — unmaintained.

## 4.2 The Cyberpunk 2077 game directory

> **Page:** https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-users/users-modding-cyberpunk-2077/the-cyberpunk-2077-game-directory
> Published Jan 27 2024 by mana vortex · Last documented update Jan 19 2026 by minnierylands

The game directory is the folder called `Cyberpunk 2077` — where Windows puts everything to run the game, **including mods**. Default install locations:

| Store | Default path |
|---|---|
| Steam | `C:\Program Files (x86)\Steam\steamapps\common\Cyberpunk 2077` |
| GOG | `C:\Program Files (x86)\GOG Galaxy\Games\Cyberpunk 2077` |
| Epic | `C:\Program Files\Epic Games\Cyberpunk 2077` |

If it's not there: Steam → right-click game → `Manage` → `Browse local files`; GOG → `More` → `Manage Installation` → `Show folder`; Epic → right-click → `Manage` → folder icon.

**Where mods actually live inside the game directory** (as covered throughout this document):

| Path | Contents |
|---|---|
| `archive\pc\mod` | loose `.archive` asset mods (WolvenKit's default install target) |
| `r6\scripts` | REDscript mods (`.reds`) |
| `r6\tweaks` | TweakXL YAML mods (`.yaml`) |
| `bin\x64\plugins\cyber_engine_tweaks\mods` | CET Lua mods (one subfolder per mod, each with `init.lua`) |
| `red4ext\plugins` | RED4ext plugins (`.dll`, one folder per plugin — incl. TweakXL/ArchiveXL and redscript_dap) |
| `tools\redmod` | CDPR's official REDmod tooling (incl. `scripts` — the decompiled game scripts) |

**Deleting residual files from a mod:** open the game folder in Explorer, use the search bar (`Ctrl+F`) to search for the mod's name (e.g. `atelier`), then multi-select (`Ctrl`+click) and delete — right-click → "open file location" shows the containing folder when in doubt.

## 4.3 TweakXL: How to YAML (tweak modding basics)

> **Page:** https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-creators-theory/core-mods-explained/tweakxl/tweakxl-changing-game-records/how-to-yaml-tweak-modding-basics
> Created May 5 2024 by mana vortex. *"It's not optimal; it's slow, tedious, and redundant. However… you will be able to create a functional tweak with this method."*

**You need:** [Wolvenkit](https://github.com/WolvenKit/WolvenKit/releases/) · [VS Code](https://code.visualstudio.com/download) (or Notepad++) · [TweakXL](https://github.com/psiberx/cp2077-tweak-xl/releases) · [RED4ext](https://github.com/WopsS/RED4ext/releases) · **the [YAML Tweaks bible](https://github.com/psiberx/cp2077-tweak-xl/wiki/YAML-Tweaks) bookmarked** · [yamllint.com](https://www.yamllint.com/) · patience.

### Understanding YAML tweaks

YAML tweaks are like a "decompiled" version of the `.tweaks` files inside the REDmod folder — easier to read, with some syntax differences. (You can also write [RED-syntax tweaks](https://github.com/psiberx/cp2077-tweak-xl/wiki/RED-Tweaks) in TweakXL.)

**When your mod just stops working:** a single error in your YAML breaks the entire file. Check [yamllint.com](https://www.yamllint.com/), then read the TweakXL log: `Cyberpunk 2077\red4ext\plugins\TweakXL\TweakXL.log`.

**Indentation:** mandatory in YAML — it *is* the structure (`is` nested under `This` is accessed as `This.is`). Indent with spaces only. **DON'T USE TAB FOR INDENTATION.** "If you indent wrong, your mod won't work, simple as this."

**Key uniqueness:** duplicate keys **break** the file (yamllint catches this).

### Records, flats, inlines

- **Records** are unique containers grouping properties (other records or flats). **Record names must be unique** — two records with the same name overwrite each other.
- **Flats** are **values**: integers, floats, strings/characters, booleans — or more complex things (see [psiberx on flats](https://github.com/psiberx/cp2077-tweak-xl/wiki/YAML-Tweaks#flats)).
- **Inlines** create records nested directly inside another record's property instead of under their own name. Same thing, two styles:

```yaml
# Named records:
MyBigRecord:
  $type: gamedataGameplayLogicPackage_Record
  statModifiers:
   - RecordOne
   - Record2

RecordOne:
  $type: gamedataConstantStatModifier_Record
  value: 1
  modifierType: Additive
  statType: BaseStats.ExampleBaseStat1

Record2:
  $type: gamedataConstantStatModifier_Record
  value: 4
  modifierType: Additive
  statType: BaseStats.ExampleBaseStat2
```

```yaml
# The same, inline:
MyBigRecord:
  $type: gamedataGameplayLogicPackage_Record
  statModifiers:
   - $type: gamedataConstantStatModifier_Record
     value: 1
     modifierType: Additive
     statType: BaseStats.ExampleBaseStat1
   - $type: gamedataConstantStatModifier_Record
     value: 4
     modifierType: Additive
     statType: BaseStats.ExampleBaseStat2
```

> 🔥 **CRITICAL RULE — never base your records on `inlineX` records.** The game auto-generates names like `RecordName_inline0`, `RecordName_inline1` for readability, and **the numbering can change without ANY warning on every game update** (it depends on the inline's position inside its parent). A record that was `MyBigRecord_inline0` (value 1, `ExampleBaseStat1`) in 2.1 may be a completely different record in 2.2 (value 8, `ExampleBaseStat3`). Basing your items on inlineX records "could prevent your mod from working on ANY update." "It doesn't matter that popular modders do this, DON'T."

### Prereqs, Effectors, TweakDB

- **Prereqs** = prerequisites: records checking that conditions are met (e.g. before an Effector activates). Lists: [Types of tweak records](https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-creators-theory/tweaks/tweaks/types-of-tweak-records.md) · [Cheat Sheet: Prereqs](https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-creators-theory/references-lists-and-overviews/cheat-sheet-tweak-ids/cheat-sheet-prereqs.md)
- **Effectors** = "something that activates some Effect" under Prereq conditions — stats, visual effects, almost anything.
- **TweakDB:** *"Tweaks and scripts are 2 sides of the same coin."* A tweak alone does nothing — the engine uses records via scripts. Script = the **instruction**, tweak = the **definition** ("Take 500g of `Items.Flour`"). Browse it with the WolvenKit Tweak Browser (below) or other ways listed under [Browsing the tweak database](https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-creators-theory/tweaks/tweaks/browsing-the-tweak-database.md).

### Workflow: researching your tweak mod

1. **Find the thing you want to do.** Example: an item with Rogue's boots Thrusters mechanic. Item display names ≠ internal names — look the item up on the [community wiki](https://cyberpunk.fandom.com/) (e.g. [Retrothrusters](https://cyberpunk.fandom.com/wiki/Retrothrusters_\(from_Rogue\)) → internally `q115_thrusters`). Item IDs: see [Spawn Codes (BaseIDs/Hashes)](https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-creators-theory/references-lists-and-overviews/equipment/spawn-codes-baseids-hashes.md).
2. **WolvenKit Tweak Browser:** create a project (keep a dedicated "TEST" research project), open the Tweak Browser tab, search e.g. `q115_thrusters`, enable `Filter → Show inline records`, right-click each relevant record → **Add TweakXL Override** (for the example: the base record + `inline0` + `inline1`, skipping the `rogue`/`weyland` variants). The generated YAML overrides land in the project's `tweaks` folder (hover → yellow folder icon opens it in Explorer).
3. **Merge the YAMLs in VS Code:** open the generated files; copy the contents of the last inline into the record before it, then paste the merged block into the base record — you now have the complete nested structure in one file. VS Code's double-click word-highlighting (and the minimap highlights) show exactly how things nest on any item you find.
   - The Thrusters records sit nested under the item's `OnEquip` parameter — that's where effect-bearing logic commonly lives. "Not all items need the effects nested in the same places."
   - > 💡 **ALWAYS FIND A WORKING EXAMPLE IN THE BASE GAME IF YOU ARE NEW ON THIS** — *trust me* (author's emphasis).

**Final thoughts:** this method applies to **anything** in TweakDB; how many inlines you'll find varies per case ("some items have more than 30 inlines… You are warned"). It's inefficient but teaches you how records nest — once you understand that, creating items gets much easier. Bookmark the [YAML bible](https://github.com/psiberx/cp2077-tweak-xl/wiki/YAML-Tweaks); lint at [yamllint.com](https://www.yamllint.com/).

## 4.4 Analysing other mods

> **Page:** https://wiki.redmodding.org/cyberpunk-2077-modding/modding-guides/analysing-other-mods
> The "fix or update an existing mod" workflow.

> ⚠️ You are looking at somebody else's work. **Always credit** if you use anything, unless explicitly stated otherwise. Some modders don't want their mods unbundled — most don't mind personal use, but seek permission and respect their decision.

Required: [WolvenKit](https://github.com/WolvenKit/WolvenKit/releases). To **edit** files you need a [Wolvenkit project](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/usage/wolvenkit-projects).

1. **Switch to the mod browser** (in Wolvenkit's Asset Browser) — after installing the mod (or adding its folder as an [extra mod directory](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/settings) in Wolvenkit settings), browse it like game files and add contents to your project.
2. **Find the correct files:** folders in the mod browser correspond to installed `.archive` file names. Search syntax examples:
   - all `.mlsetup` (colour definition) files in the Netrunning Suits mod: `archive:ArchiveXL_Netrunner > .mlsetup`
   - all mesh files in a custom t-shirt mod: `archive:my_tshirt > .mesh`
3. **Add files to your project:** check the box, right-click → `Add selected items to project`. Done — edit away.

**Troubleshooting:**

- *"I can't add anything!"* — you need a Wolvenkit project open (name shows top-right).
- *"All file names are numbers / only bin files"* — the archive was packed with an incompatible hashing-algorithm version. Try the crosshair button next to the mod-browser search bar (scans mods to resolve hashes); failing that, open the archive with WolvenKit [8.9](https://github.com/WolvenKit/WolvenKit/releases/tag/8.9.0) or [8.7](https://github.com/WolvenKit/WolvenKit/releases/tag/8.7.0) (older builds are incompatible with game ≥ 1.6); failing that, guess — or inspect files/properties in the File Editor.
- Some authors deliberately corrupt their archives against Wolvenkit; the game tolerates more than WKit, so such mods still usually work. Beyond that, "you're out of luck."

## 4.5 Cyber Engine Tweaks: essentials

> **Pages:** [Mod Structure](https://wiki.redmodding.org/cyber-engine-tweaks/first-steps/mod-structure) · [Useful commands](https://wiki.redmodding.org/cyber-engine-tweaks/console/console/how-do-i) (Cyber Engine Tweaks wiki, converted 2026-09-01)

### Mod structure

CET looks for mods inside its `/mods/` folder, one subfolder per mod (snake_case recommended):

```
Cyberpunk 2077/
└─ bin/x64/plugins/cyber_engine_tweaks/mods/
   ├─ mod_1/
   ├─ mod_2/
   └─ my_mod/          <- here
      └─ init.lua      <- entry point, executed on game launch
```

- `init.lua` is the **only automatically loaded file** — it should contain all initialization code.
- Each mod has read/write access **only to its own subfolder**.
- Minimal working `init.lua`:

```lua
-- mod info
mod = {
    ready = false
}

-- print on load
print('My Mod is loaded!')

-- onInit event
registerForEvent('onInit', function()
    -- set as ready
    mod.ready = true
    -- print on initialize
    print('My Mod is initialized!')
end)

-- return mod info
-- for communication between mods
return mod
```

- Launch the game, open the CET console, and you should see your text. **"Reload All Mods"** on the CET overlay live-reloads changes — no game restart.
- Inter-mod communication: `GetMod()`. Next steps: the CET [Events](https://wiki.redmodding.org/cyber-engine-tweaks/cet-functions/events.md) (`onInit`, `onUpdate`, `onDraw`, `onOverlayOpen/Close`, `onShutdown`, `onTweak`), hotkeys (`RegisterHotkey`/`RegisterInput`), and Observe/Override/NewProxy (CET's equivalents of REDscript's hook annotations).
- Example projects: [the docs repo's `_example_mods_and_templates/cyber_engine_tweaks`](https://github.com/CDPR-Modding-Documentation/Cyberpunk-Modding-Docs/tree/main/_example_mods_and_templates/cyber_engine_tweaks).

### Useful console commands

> ⚠️ Commands are **case-sensitive**; many changed with game 2.0. Full lists: [CET Console Commands for Patch 2.x](https://1drv.ms/x/s!ArM35g0UkWjvjcVPT-fhFPPCZUfDLw?e=BOxScl) (from #cet-support on the [redmodding Discord](https://discord.gg/redmodding)) · [Patch 1.x legacy sheet](https://docs.google.com/spreadsheets/d/1iuq4Srh_661PdY_17bnrU15UbtCLieO_0ZhQ0uqQ0_Y/edit#gid=0).

```lua
-- Items (find IDs: spawn codes page on the yellow wiki)
Game.AddToInventory("Items.money", 10000)              -- 10,000 eddies
Game.AddToInventory("Items.SQ031_Samurai_Jacket", 1)   -- Johnny's jacket

-- Common utilities:
Game.AddToInventory("Ammo.HandgunAmmo", 500)
Game.AddToInventory("Items.LegendaryMaterial1", 1000)  -- crafting components
Game.AddToInventory("Items.QuickHackLegendaryMaterial1", 1000)

-- Level
Game.SetLevel("Level", 60, 1)

-- Attributes (formerly Game.SetAttribute)
PlayerDevelopmentSystem.GetInstance(Game.GetPlayer()):GetDevelopmentData(Game.GetPlayer()):SetAttribute("Strength", 15)

-- Perk / attribute points (formerly Game.GiveDevPoints)
PlayerDevelopmentSystem.GetInstance(Game.GetPlayer()):GetDevelopmentData(Game.GetPlayer()):AddDevelopmentPoints(5, gamedataDevelopmentPointType.Attribute)
PlayerDevelopmentSystem.GetInstance(Game.GetPlayer()):GetDevelopmentData(Game.GetPlayer()):AddDevelopmentPoints(3, gamedataDevelopmentPointType.Primary)

-- Teleport: get coordinates…
print(Game.GetPlayer():GetWorldPosition())
-- …then travel (coords also in .streamingsector nodeData; popular list on the CET wiki)
Game.GetTeleportationFacility():Teleport(GetPlayer(), ToVector4{x=X, y=Y, z=Z, w=1}, ToEulerAngles{roll=0, pitch=0, yaw=0})

-- Quest facts (no way to fix stuck quests via console)
Game.GetQuestsSystem():SetFactStr("sq032_johnny_friend", 1)  -- e.g. secret ending
```

More facts: [Quests, facts and files](https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-creators-theory/files-and-what-they-do/file-formats/quests-.scene-files/quests-facts-and-files) on the yellow wiki.

## 4.6 Cyber Engine Tweaks wiki index

> **Source:** https://wiki.redmodding.org/cyber-engine-tweaks/llms.txt (fetched 2026-09-01). Selected highlights; append `.md` to any URL for Markdown.

- **Getting started:** [Welcome](https://wiki.redmodding.org/cyber-engine-tweaks/master.md) · [Installation](https://wiki.redmodding.org/cyber-engine-tweaks/getting-started/installing.md) · [Troubleshooting](https://wiki.redmodding.org/cyber-engine-tweaks/getting-started/installing/troubleshooting.md) · [Linux/Proton](https://wiki.redmodding.org/cyber-engine-tweaks/getting-started/installing/linux-proton.md) · [Uninstall](https://wiki.redmodding.org/cyber-engine-tweaks/getting-started/installing/uninstalling.md)
- **Console/overlay:** [Usage](https://wiki.redmodding.org/cyber-engine-tweaks/console/usage.md) · [Console](https://wiki.redmodding.org/cyber-engine-tweaks/console/console.md) · [Useful commands](https://wiki.redmodding.org/cyber-engine-tweaks/console/console/how-do-i.md) · [Bindings](https://wiki.redmodding.org/cyber-engine-tweaks/console/bindings.md) · [Settings & config file](https://wiki.redmodding.org/cyber-engine-tweaks/console/settings.md) · [TweakDB Editor](https://wiki.redmodding.org/cyber-engine-tweaks/console/usage-1.md) · [Game Log](https://wiki.redmodding.org/cyber-engine-tweaks/console/usage-2.md)
- **Modding:** [Introduction](https://wiki.redmodding.org/cyber-engine-tweaks/introduction.md) · [First Steps](https://wiki.redmodding.org/cyber-engine-tweaks/first-steps.md) · [Mod Structure](https://wiki.redmodding.org/cyber-engine-tweaks/first-steps/mod-structure.md) · [Logs & Debug](https://wiki.redmodding.org/cyber-engine-tweaks/first-steps/logs-debug.md) · [Good Practices](https://wiki.redmodding.org/cyber-engine-tweaks/first-steps/good-practices.md) · [Scripting API](https://wiki.redmodding.org/cyber-engine-tweaks/scripting-api.md)
- **CET functions:** [overview](https://wiki.redmodding.org/cyber-engine-tweaks/cet-functions.md) · Events (onInit/onUpdate/onDraw/onOverlayOpen/onOverlayClose/onShutdown/onTweak) · Hotkeys (RegisterHotkey/RegisterInput) · Misc (debug/getters) · [Observe, Override, NewProxy](https://wiki.redmodding.org/cyber-engine-tweaks/cet-functions/observers.md) · Movement/Camera · Special Types · [TweakDB methods](https://wiki.redmodding.org/cyber-engine-tweaks/cet-functions/tweakdb.md)
- **Examples:** [Snippets & Examples](https://wiki.redmodding.org/cyber-engine-tweaks/snippets-examples.md) · [ImGui UI examples](https://wiki.redmodding.org/cyber-engine-tweaks/snippets-examples/ui-examples.md) · Utilities (async/waiting, files, hooks, tables, debug) · [Observing weapon hits](https://wiki.redmodding.org/cyber-engine-tweaks/snippets-examples/observing-weapon-hits.md) · [Base status effects](https://wiki.redmodding.org/cyber-engine-tweaks/base-status-effects.md)
- **Extras:** [CET and Codeware](https://wiki.redmodding.org/cyber-engine-tweaks/cet-and-codeware.md) · [Teleportation locations](https://wiki.redmodding.org/cyber-engine-tweaks/teleportation-locations.md) · [Resources](https://wiki.redmodding.org/cyber-engine-tweaks/resources.md)

## 4.7 For AI agents: live documentation access

> The single most useful thing for an AI working on CP2077 mods: **all redmodding wikis are GitBook spaces that serve machine-readable docs.** No scraping needed.

**For every `wiki.redmodding.org` space:**

| Trick | URL pattern |
|---|---|
| Markdown version of any page | append `.md` to the page URL (e.g. `/wolvenkit/getting-started/download.md`) |
| Full page index | `<space>/llms.txt` |
| Sitemap | `<space>/sitemap.md` |
| **Entire wiki in one file** | `<space>/llms-full.txt` |
| **Ask a question** | `GET <any-page>.md?ask=<specific question>&goal=<end goal>` — returns a direct answer with excerpts and source links |

**The spaces:** `cyberpunk-2077-modding` (the "yellow wiki" — guides, theory, troubleshooting) · `wolvenkit` (the app) · `redscript` (the language) · `cyber-engine-tweaks` (CET) · `nativedb-documentation`. **RED4ext's docs live separately at https://docs.red4ext.com** (same tricks work: [llms.txt](https://docs.red4ext.com/llms.txt), `.md` suffix) — plugin-dev pages: creating a plugin, custom native classes, native functions, game states, logging, RedLib, red-cli install.

**Beyond the wikis:**

- **NativeDB** — https://nativedb.red4ext.com/ : every RTTI definition (classes, structs, enums, functions) with copy-ready REDscript/Lua snippets. See Part 6, Appendix L.
- **Decompiled game scripts** — https://codeberg.org/adamsmasher/cyberpunk (or `Cyberpunk 2077\tools\redmod\scripts` if the REDmod DLC is installed). Appendix K.
- **CDPR-Modding-Documentation on GitHub** — https://github.com/CDPR-Modding-Documentation (Redscript-Wiki, Cyberpunk-Modding-Docs with example mods/templates).
- **psiberx's TweakXL wiki ("YAML bible")** — https://github.com/psiberx/cp2077-tweak-xl/wiki/YAML-Tweaks
- **Framework log files** (first stop when fixing a broken install) — table in Part 6, Appendix H.
- **Community:** REDmodding Discord — https://discord.gg/redmodding

**Verification rules still apply** (see Part 5, §8): these sources are how you *avoid inventing* classes, records, signatures, and file paths. If it isn't in NativeDB, the decompiled scripts, or a working mod, say so and verify first.

## 4.8 Types of tweak records

> **Page:** https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-creators-theory/tweaks/tweaks/types-of-tweak-records
> Created Jan 13 2024 by mana vortex. ⚠️ Wiki's own note: "a work in progress, as the tweak database is huge and barely-documented." Quick overviews: [Cheat Sheet: Tweaks](https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-creators-theory/references-lists-and-overviews/cheat-sheet-tweak-ids.md).

### Condition

A wrapper of a Prereq with additional finetuning. Example — condition to check if attack type is ranged:

```swift
Conditions.Is_Attack_Ranged:
  $type: gamedataHitPrereqCondition_Record
  invert: False
  onlyOncePerShot: True
  type: Prereqs.AttackType
  attackType: Ranged
```

| Property | Explanation |
|---|---|
| `invert` | trigger when the condition is **not** met? |
| `onlyOncePerShot` | limit to one proc per bullet? |
| `type` | a Prereq — *not* the same as `$type`! |
| `attackType` | finetuning of `type` |

Existing examples: `Perks.IsHitTargetAlive_inline2` (is target alive?), `Perks.HitIsBodyPartHead_inline0` (is the hit a headshot?).

### Effector

The tweak version of an `if`-condition: uses Conditions or Prereqs before triggering its effect.

```swift
{
    prereqRecord = "Prereqs.ProcessHitTriggered";
    percentMult = 0.25f;
    unitThreshold = 10f;
} : MultiplyDamageWithVelocity,
{
    prereqRecord = "Perks.IsHitQuickMelee";
    value = 1.5f;
} : MultiplyDamage
```

| Property | Explanation |
|---|---|
| `prereqRecord` | a Prereq to check if the effector should become active |
| `unitThreshold` | a lower bound for the condition |
| `percentMult` | multiplier by percentage (0.25 → 125%) |
| `value` | the numeric value (1.5 → 150%) |

Existing examples: `MultiplyDamageWithVelocity` (multiply damage by `percentMult` when velocity > `unitThreshold`), `MultiplyDamage`.

### Prereq

The prerequisite for e.g. an Effector. Full list: [Cheat Sheet: Prereqs](https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-creators-theory/references-lists-and-overviews/cheat-sheet-tweak-ids/cheat-sheet-prereqs.md).

### StatModifier

Adds a quality to an item, modifying its stats. **Qualities** in descending order:

```
Quality.IconicItem
Quality.LegendaryPlus
Quality.Legendary
Quality.EpicPlus
Quality.Epic
Quality.RarePlus
Quality.Rare
Quality.UncommonPlus
Quality.Uncommon
Quality.CommonPlus
Quality.Common
```

**BaseStats** entries start with `BaseStats.` (e.g. `BaseStats.ReloadTimeBonus`) — numeric (multipliers/additions) unless specified otherwise. Lists: [Cheat Sheet: Base Stats](https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-creators-theory/references-lists-and-overviews/cheat-sheet-tweak-ids/cheat-sheet-base-stats.md) · [Cheat Sheet: Weapon BaseStats](https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-creators-theory/references-lists-and-overviews/cheat-sheet-tweak-ids/weapons/cheat-sheet-weapon-basestats.md)

Worked example of all of the above (custom weapon): [New Iconic Weapon: Step by Step](https://wiki.redmodding.org/cyberpunk-2077-modding/modding-guides/items-equipment/adding-new-items/weapons/new-iconic-weapon-step-by-step.md).

## 4.9 Spawn Codes (BaseIDs/hashes)

> **Page:** https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-creators-theory/references-lists-and-overviews/equipment/spawn-codes-baseids-hashes

Each item is **uniquely identified** by its BaseID string ("netrunner-ese for text"), spawnable via CET:

```
Game.AddToInventory("Items.money", 5000)
```

You can usually find any BaseID on the [fandom wiki](https://cyberpunk.fandom.com/wiki/Cyberpunk_2077_Clothing) — search the item, expand **"technical details"** in the infobox.

**The naming scheme:** a BaseID usually = item name + appearance variant. `Items.Vest_17_basic_01`: `Vest_17` is the item (use it to find control files), `basic_01` is the variant loaded by the control files.

**Finding the item's files (the .app → mesh chain):**

1. WolvenKit Asset Browser: search `vest_17 > .app`. Multiple results → hover for paths, pick the one in a `player` folder. Open it ("without adding to project").
2. In the .app file, open `appearances` — suffices denote body gender/camera mode (`basic_02_w` / `basic_02_m`).
3. Open the desired appearance → `components` array → the component with `mesh` in its name → the mesh file's `DepotPath` is your asset.

Then: use it as the base of a new item via the [Adding new items](https://wiki.redmodding.org/cyberpunk-2077-modding/modding-guides/items-equipment/adding-new-items.md) guide, or change its materials via [Changing materials, colors and textures](https://wiki.redmodding.org/cyberpunk-2077-modding/modding-guides/items-equipment/editing-existing-items/changing-materials-colors-and-textures.md).

**Alternative lookups:**

- **Tweak Browser** (for items that break the naming scheme, e.g. `Q005_Johnny_Pants`): search the record in WolvenKit's Tweak Browser (pinned right side as of WKit 8.14), find its `appearanceName` property (e.g. `l1_pants_16_q005_johnny_`) → continue with the .app search above.
- **By wearing the item:** [RedHotTools' world inspector](https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-creators-theory/modding-tools/redhottools/rht-the-world-inspector.md) can watch the player; garment components are usually `entGarmentSkinnedMeshComponent`/`entSkinnedMeshComponent` (body parts: `entMorphtargetSkinnedMeshComponent`), garment files use prefixes (`t1_`/`t2_` torso, `l1_` legs, `hh_` hair…), and re-equipping puts the component at the bottom of the list.
- **From a screenshot:** try the [Equipment Databases](https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-creators-theory/references-lists-and-overviews/equipment/equipment-databases.md), or ask on the REDmodding Discord `#whats-that-mod`.
- **Last resort:** [Wolvenkit search](https://wiki.redmodding.org/wolvenkit/wolvenkit-app/usage/wolvenkit-search-finding-files) and dig for the mesh directly.

## 4.10 Browsing the Tweak database

> **Page:** https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-creators-theory/tweaks/tweaks/browsing-the-tweak-database
> An *entity* is any "object" in the game — an NPC, a weapon, a door or an exploding barrel.

Three ways to inspect TweakDB ("a big part of tweak modding is exploration"):

1. **CET's TweakDB editor** — edit entity properties **live in-game**. Changes don't persist across restarts; sometimes need a reload. "The fastest and most comfortable way to fuck around and find out." (Docs: [CET wiki](https://wiki.redmodding.org/cyber-engine-tweaks/console/usage-1).)
2. **The Wolvenkit Tweak Browser** — the easiest way to *create* tweaks: generates files containing the record's properties (defined or inherited). Example output for `WilsonWeaponModAbility`:

```yaml
Items.WilsonWeaponModAbility:
  $type: gamedataGameplayLogicPackage_Record
  stackable: False
  UIData: Items.WilsonWeaponModAbility_inline0
  animationWrapperOverrides: []
  effectors:
    - Items.WilsonWeaponModAbility_inline1
    - Items.WilsonWeaponModAbility_inline2
  items: []
  statPools: []
  stats: []
```

3. **The `.tweak` files** (requires the **REDmod DLC**) — plain text, in `Cyberpunk 2077\tools\redmod\tweaks`. Search across them with VS Code (`Ctrl+Shift+F`), Notepad++ (`Ctrl+Shift+F`, Find in Files), IntelliJ, or [Agent Ransack](https://www.mythicsoft.com/agentransack/). Much more readable than the Tweak Browser for understanding structure.

**PowerShell grep** (run from the tweaks directory — dumps unique matches to Output.txt):

```powershell
$outfile = "Output.txt"
$searchString = '"BaseStats\.'   # treated as regular expression

Clear-Content -Path $outfile
$UniqueFindList = [Collections.Generic.HashSet[string]]::new( [StringComparer]::InvariantCultureIgnoreCase )
Get-ChildItem -Recurse -Filter *.tweak | ForEach-Object {
    Get-Content $_.FullName | Select-String "$searchString" | ForEach-Object {
        $_.Line.Trim() -replace '^[^"]+"' -replace '^"' -replace '";?$' -replace '",.*$'
    } | Where-Object { $UniqueFindList.Add($_) }
} | Sort-Object | Out-File -FilePath "$outfile"
```

**Worked example** — tracing Wilson's iconic gun: search `Preset_Lexington_Wilson` → found in `tweaks/base/gameplay/static_data/database/items/weapons/ranged/handguns/lexington/preset_base_lexington.tweak`. Its iconic mod slot:

```swift
{
    slot = "AttachmentSlots.IconicWeaponModLegendary";
    itemPartPreset = "Items.WilsonWeaponMod";
}
```

Following `Items.WilsonWeaponMod` to `iconic_mods.tweak`:

```swift
WilsonWeaponMod : IconicWeaponModBase
{
    OnAttach =
    [
       "Items.WilsonWeaponModAbility"
    ];
    statModifiers +=
    [
       {
          statType = "BaseStats.ReloadTimeBonus";
          modifierType = "Additive";
          value = -0.1f;
       } : ConstantStatModifier,
       {
          statType = "BaseStats.RecoilKickMin";
          modifierType = "Multiplier";
          value = 0.8f;
       } : ConstantStatModifier
       // …further multipliers: RecoilKickMax 0.8, SpreadDefaultX 0.66,
       // SpreadMaxX 0.66, HitDismembermentFactor 3, HitWoundsFactor 3, EffectiveRange 0.75
    ];
    buyPrice = [];
    sellPrice = [];
}
```

And `Items.WilsonWeaponModAbility` in `mods_abilities.tweak` (this is what those effectors in 4.8 look like in the wild):

```
WilsonWeaponModAbility : IconicWeaponModAbilityBase
{
    UIData =
    {
       iconPath = "ability_offensive";
       localizedDescription = "LocKey#50743";
    };
    effectors =
    [
       {
          prereqRecord = "Prereqs.ProcessHitTriggered";
          percentMult = 0.25f;
          unitThreshold = 10f;
       } : MultiplyDamageWithVelocity,
       {
          prereqRecord = "Perks.IsHitQuickMelee";
          value = 1.5f;
       } : MultiplyDamage
    ];
}
```

> 💡 Note how the `.tweak` syntax (`record : Type { … }`, `value = 0.8f`) differs from TweakXL YAML (`$type:`, `value: 0.8`) — same data, two encodings. See 4.3 and the [YAML bible](https://github.com/psiberx/cp2077-tweak-xl/wiki/YAML-Tweaks).

---

# REDscript Reference — RAG Edition (Parts 5 & 6)

> **Provenance:** user-supplied reference document, saved & fact-checked 2026-09-01.
> On the same date, every page linked in this file was fetched and converted in full — see **Part 6** (Appendices A–L, since extended to R). Part 5 below is the original compact reference (examples/signatures verified against the live wikis and NativeDB; two stale links corrected in §11, one log path clarified in §9).

**Purpose:** compact, source-grounded reference for an AI assistant working on Cyberpunk 2077 REDscript. Prefer the actual game declarations/decompiled scripts and NativeDB for target signatures. **Do not invent classes, methods, parameters, events, or return types.**

## Table of Contents

**Part 5 — Compact reference**
1. [What REDscript is](#1-what-redscript-is) · 2. [Hooking with @wrapMethod](#2-hooking-with-wrapmethod) · 3. [Hooking with @replaceMethod](#3-hooking-with-replacemethod) · 4. [Other annotations](#4-other-annotations) · 5. [Finding a valid hook target](#5-finding-a-valid-hook-target) · 6. [Common documented hook examples](#6-common-documented-hook-examples) · 7. [No main() entry point](#7-redscript-does-not-use-a-normal-main-entry-point) · 8. [AI anti-hallucination rules](#8-ai-anti-hallucination-rules) · 9. [Troubleshooting basics](#9-troubleshooting-basics) · 10. [Core distinction](#10-core-distinction) · 11. [Source references](#11-source-references) · 12. [Verification notes](#12-verification-notes-2026-09-01)

**Part 6 — Full source texts** (fetched & converted 2026-09-01)
[A. Redscript Wiki — Home](#appendix-a--redscript-wiki--home) · [B. How to start REDscripting](#appendix-b--how-to-start-redscripting) · [C. How to create a hook](#appendix-c--how-to-create-a-hook) · [D. Things to hook](#appendix-d--things-to-hook) · [E. Hook Annotations](#appendix-e--hook-annotations) · [F. REDscript in 2 minutes](#appendix-f--redscript-in-2-minutes) · [G. Redscript Wiki — full page index](#appendix-g--redscript-wiki-full-page-index) · [H. Finding and reading log files](#appendix-h--finding-and-reading-log-files) · [I. Red Hot Tools: Hot Reload](#appendix-i--red-hot-tools-hot-reload) · [J. red-cli](#appendix-j--red-cli) · [K. Codeberg decompiled-scripts mirror](#appendix-k--codeberg-decompiled-scripts-mirror) · [L. NativeDB](#appendix-l--nativedb) · [M. The redscript compiler](#appendix-m--the-redscript-compiler-jac3km4redscript) · [N. redscript-ide](#appendix-n--redscript-ide-language-server--debugger) · [O. redscript-dap](#appendix-o--redscript-dap-the-debugger-backend) · [P. Data Types](#appendix-p--data-types-native-types) · [Q. Modules](#appendix-q--modules) · [R. Logging](#appendix-r--logging)

---

# Part 5 — REDscript: Compact Reference

## 1. What REDscript is

REDscript is an open-source scripting language/toolset for Cyberpunk 2077's scripting runtime. Scripts use the `.reds` extension and are loaded from the game's `r6\scripts` directory (including subfolders).

For development, create the project **outside** the game directory and copy/install the resulting scripts into the game when testing.

## 2. Hooking with `@wrapMethod`

`@wrapMethod(ClassName)` is used to wrap an existing non-native method. The wrapper uses the same method name and parameter signature as the target.

The original implementation is invoked through `wrappedMethod(...)`.

Minimal documented pattern (verbatim from the wiki's "How to start REDscripting"):

```reds
@wrapMethod(DamageSystem)
private func ProcessLocalizedDamage(hitEvent: ref<gameHitEvent>) {
    Log("Yay, my custom code!");
    wrappedMethod(hitEvent);
}
```

Important:

- `wrappedMethod(...)` is the mechanism that reaches the underlying/original method.
- Forward the original arguments when preserving vanilla behavior.
- A wrapper can execute custom logic before and/or after the original call.
- The target must be a method that can be wrapped; native functions have restrictions.
- Do not invent the target class or method signature. Verify it first.

## 3. Hooking with `@replaceMethod`

`@replaceMethod(ClassName)` replaces the existing implementation rather than wrapping it.

Documented pattern:

```reds
@replaceMethod(YourWrappingTarget)
protected cb func OnSomethingHappens(originalEventParam: ref<SomeRef>) -> Bool {
    return false;
}
```

Use replacement only when intentionally replacing vanilla behavior. If vanilla behavior should still execute, `@wrapMethod` is generally the relevant pattern.

## 4. Other annotations

REDscript annotations can change or extend existing methods/classes. Relevant annotations include:

- `@wrapMethod`
- `@replaceMethod`
- `@addMethod`
- `@addField`

NativeDB can generate declarations/snippets for annotations and target functions. Configure its clipboard syntax for REDscript when available.

Do not assume annotations can modify arbitrary modded methods/classes, and do not use these annotations on native functions where the documentation says they are unsupported.

## 5. Finding a valid hook target

Recommended workflow:

1. Define the behavior you want to change.
2. Identify the game system/class responsible.
3. Search NativeDB for a relevant class/function.
4. Use NativeDB's REDscript clipboard snippet when possible.
5. Check the decompiled game scripts to understand the real implementation and surrounding types.
6. Verify the exact method name, parameters, return type, visibility, and modifiers.
7. Write the smallest possible wrapper.
8. Compile/test and inspect the redscript log.

Useful sources:

- **NativeDB:** https://nativedb.red4ext.com/ — the copy icon yields a ready-to-use `wrapMethod` snippet *(full readme: Appendix L)*
- **Decompiled game scripts** (included with the REDmod DLC): `Cyberpunk 2077\tools\redmod\scripts`
- **Community/source mirror** (referenced by the Redscript Wiki): https://codeberg.org/adamsmasher/cyberpunk *(details: Appendix K)*

## 6. Common documented hook examples

The Redscript Wiki ("Things to hook") provides examples such as:

```reds
@wrapMethod(PlayerPuppet)
protected cb func OnMakePlayerVisibleAfterSpawn(evt: ref<EndGracePeriodAfterSpawn>) -> Bool {
}
```

```reds
@wrapMethod(PlayerPuppet)
protected cb func OnAction(action: ListenerAction, consumer: ListenerActionConsumer) -> Bool {
}
```

```reds
@wrapMethod(ItemActionsHelper)
public final static func ConsumeItem(executor: wref<GameObject>, itemID: ItemID, fromInventory: Bool) -> Void {
}
```

These examples demonstrate the important point: the wrapper declaration must match a real game method signature. Treat example targets as references, not as a reason to invent additional APIs. *(Many more verified targets: Appendix D.)*

## 7. REDscript does not use a normal `main()` entry point

Do not generate a generic `main()` function just because this is a programming language.

The official Redscript Wiki explicitly states that REDscript normally injects code using hook annotations. Scriptable classes (ScriptableSystem / ScriptableService) can also be used for code that needs to run through supported systems.

## 8. AI anti-hallucination rules

When answering Cyberpunk REDscript questions:

1. Never invent a Cyberpunk-specific class, event, method, enum, record, or API.
2. Never assume a function signature from a generic programming pattern.
3. Distinguish REDscript from CET Lua, RED4ext C++, REDmod, TweakXL YAML, and ArchiveXL.
4. Verify hook targets against NativeDB, decompiled scripts, or a supplied working mod before claiming code is valid.
5. If the available references do not contain a target signature, explicitly say that the signature needs verification.
6. Prefer modifying an existing working script over generating an entire mod from scratch.
7. Preserve vanilla behavior by calling `wrappedMethod(...)` when appropriate.
8. Keep changes minimal and explain exactly what changed.
9. If the user provides a script, analyze the supplied code before proposing replacements.
10. If a compilation error occurs, use the compiler/redscript log and the actual declarations to correct it.

## 9. Troubleshooting basics

A REDscript failure should be investigated using the actual log rather than guessing.

Relevant log: `Cyberpunk 2077\r6\logs\redscript_rCURRENT.log` *(the compiler's own README confirms this path — see Appendix M)*

> Note: the Redscript Wiki's own troubleshooting page instead lists `Cyberpunk 2077\r6\cache\redscript.log` (older location). If one isn't there, check the other — the location has varied across redscript versions.

If REDscript is not being invoked, verify the installation and check whether the log indicates successful invocation. For many script/cache problems, the Cyberpunk Modding Wiki recommends deleting the entire `Cyberpunk 2077\r6\cache` folder and verifying game files before deeper mod isolation.

For a mod-related failure:

- update core frameworks;
- disable non-core mods;
- test with only core frameworks;
- bisect mods to isolate the culprit;
- inspect the relevant framework log (red4ext, CET, TweakXL/ArchiveXL each have their own — see the wiki's [Finding and reading log files](https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-users/user-guide-troubleshooting/finding-and-reading-log-files)) *(full text: Appendix H)*.

## 10. Core distinction

**REDscript:**
- Language: REDscript
- Typical files: `.reds`
- Typical location: `r6\scripts`
- Main mechanism for modifying existing game methods: annotations/hooks

**CET (Cyber Engine Tweaks):**
- Language: Lua
- Typical location: `bin\x64\plugins\cyber_engine_tweaks\mods`
- Different API and runtime from REDscript

**TweakXL:**
- YAML/TweakDB-oriented framework
- Do not answer TweakXL questions with REDscript syntax

**RED4ext:**
- Plugin/framework layer (C++)
- Do not confuse RED4ext plugins with REDscript scripts

**ArchiveXL:**
- Asset/archive extension framework
- Do not confuse archive configuration with REDscript.

## 11. Source references

Primary documentation (each linked wiki page is embedded in full in Part 6):

- **Redscript Wiki (CDPR-Modding-Documentation):** https://github.com/CDPR-Modding-Documentation/Redscript-Wiki *(home page: Appendix A)*
- **Redscript Wiki on redmodding.org** (kept current; full index at [llms.txt](https://wiki.redmodding.org/redscript/llms.txt), mirrored in Appendix G):
  - How to start REDscripting: https://wiki.redmodding.org/redscript/getting-started/how-to-start-redscripting *(Appendix B)*
  - How to create a hook: https://wiki.redmodding.org/redscript/getting-started/how-to-create-a-hook *(Appendix C)*
  - Hook annotations: https://wiki.redmodding.org/redscript/language/hook-annotations *(Appendix E)*
  - Things to hook: https://wiki.redmodding.org/redscript/getting-started/how-to-create-a-hook/things-to-hook *(Appendix D)*
- **NativeDB:** https://nativedb.red4ext.com/ *(readme: Appendix L — the database itself is an interactive web app)*
- **Decompiled scripts mirror:** https://codeberg.org/adamsmasher/cyberpunk *(repo overview: Appendix K)*

This file is intentionally a compact reference. It should supplement, not replace, the actual Redscript Wiki, NativeDB, decompiled game scripts, compiler logs, and working mod source.

## 12. Verification notes (2026-09-01)

Everything below was checked against live sources on 2026-09-01:

**Confirmed accurate:**

- §2: The `DamageSystem` / `ProcessLocalizedDamage` example with `Log("Yay, my custom code!")` and `wrappedMethod(hitEvent)` is verbatim from the wiki's *How to start REDscripting* page.
- §5: NativeDB's copy icon generating a ready-to-use `wrapMethod` snippet, decompiled scripts shipping with the REDmod DLC at `Cyberpunk 2077\tools\redmod\scripts`, and the codeberg mirror are all stated on the wiki's *Things to hook* page.
- §6: All three example signatures match the wiki's *Things to hook* page exactly.
- §7: "There is no 'main' function, however, you can use *scriptable classes* to run your code, too." — direct from the wiki.
- §9: `r6\logs\redscript_rCURRENT.log` and the delete-`r6\cache` + verify-files advice match the Cyberpunk 2077 Modding wiki's *Troubleshooting* page.
- §9 (addendum): the redscript compiler's own README (Appendix M) independently confirms the log path — *"successful setup can be confirmed with logs appearing in `Cyberpunk 2077/r6/logs/redscript_rCURRENT.log`"*.

**Fixed / clarified:**

- §11: The originally-cited URLs `…/redscript/language/intro/how-to-create-a-hook` and `…/redscript/language/language-features/annotations` **do not exist** (404). Corrected to `/getting-started/how-to-create-a-hook` and `/language/hook-annotations` respectively.
- §9: Added the alternate log location `r6\cache\redscript.log` listed on the Redscript Wiki's own troubleshooting page.

**Optional extras worth knowing (from the wiki, not in the original doc):**

- `red-cli` (https://github.com/rayshader/cp2077-red-cli) — bundles and installs your scripts for you while developing *(full README: Appendix J)*.
- RedHotTools' [hot-reload](https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-creators-theory/modding-tools/redhottools/rht-hot-reload) lets you reload all scripts without restarting the game *(full page: Appendix I)*.
- [REDscript in 2 minutes](https://wiki.redmodding.org/redscript/getting-started/how-to-start-redscripting/redscript-in-2-minutes) — learn by example from real REDscript code *(full page: Appendix F)*.

---

# Part 6 — REDscript: Full Source Texts (Appendices A–R)

> All pages below were fetched and converted from the live sources on **2026-09-01**. Content is kept verbatim (including original typos like `OnCrafrtingPreview`); GitBook navigation banners and "Agent Instructions" boilerplate were stripped, and hint boxes were converted to blockquotes. Code blocks are fenced as `swift`/`reds` exactly as the sources use.

## Appendix A — Redscript Wiki (Home)

> **Source:** https://github.com/CDPR-Modding-Documentation/Redscript-Wiki (repo `README.md`, branch `main`)

# Home

## What is REDscript?

REDscript is an open-source programming language and toolset designed to work natively with Cyberpunk 2077's scripting runtime. REDscript allows modders to write scripts that extend and modify many features of the game such as user-interface, combat balance, NPC behavior, and more.

It uses the file extension .reds (e.g. `MyMod.reds`). When .red files are placed in the `Cyberpunk 2077\r6\scripts` folder (or its subfolders), they get compiled and merged with the game's internal scripts on start.

## Let's get started

- [Getting Started](https://wiki.redmodding.org/redscript/getting-started/setup)
- [Language Reference](https://wiki.redmodding.org/redscript/language/native-types)
- [Common Patterns](https://wiki.redmodding.org/redscript/references-and-examples/common-patterns)

## Websites & Community

- REDscript compiler/IDE (by jac3km4): https://github.com/jac3km4/redscript
- redscript on Nexus Mods: https://www.nexusmods.com/cyberpunk2077/mods/1511
- Discord: https://discord.gg/Epkq79kd96

## Appendix B — How to start REDscripting

> **Source:** https://wiki.redmodding.org/redscript/getting-started/how-to-start-redscripting
> Created: Apr 02 2024 by mana vortex · Last documented edit: Jul 21 2026 by Zhincore

### Summary

### How to start?

Simply open your IDE and create an empty project.

It is **discouraged** to develop directly in the game's folder, you should create your projects outside of the game, as usual for any language. *(But no one's stopping you for experiments)*

Now simply create a text file with the .reds extension, for example `MyMod.reds`. Then you're ready to code!

In REDscript we are usually *injecting* code using [hook annotations](https://wiki.redmodding.org/redscript/language/hook-annotations). There is no "main" function, however, you can use [*scriptable classes*](https://wiki.redmodding.org/redscript/references-and-examples/scriptable-systems) to run your code, too.

Example of basic hooking:

```swift
@wrapMethod(DamageSystem)
private func ProcessLocalizedDamage(hitEvent: ref<gameHitEvent>) {
    Log("Yay, my custom code!");
    wrappedMethod(hitEvent);
}
```

This code wraps a method in the game's `DamageSystem` class, which allows us to run our code! The original method still runs thanks to the special `wrappedMethod` call, so we didn't break the game (yet).

If you wanna see more examples of REDscript see [REDscript in 2 minutes](https://wiki.redmodding.org/redscript/getting-started/how-to-start-redscripting/redscript-in-2-minutes) *(Appendix F)*.

### Developing a mod

For starters it should be enough to copy-paste your script(s) into the `Cyberpunk 2077\r6\scripts` folder. You can hot-reload all scripts without restarting the game using RedHotTools: [RHT: Hot Reload](https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-creators-theory/modding-tools/redhottools/rht-hot-reload) *(Appendix I)*.

When your mod grows, you probably want to give it more structure, have proper folders in your project, maybe add a [Red4Ext plugin](https://wiki.redmodding.org/red4ext/) or a [CET integration](https://wiki.redmodding.org/cyber-engine-tweaks/).
Before it all falls down on your head, consider using the `red-cli` tool which can not only bundle all your scripts together but also install them for you while you develop: https://github.com/rayshader/cp2077-red-cli *(Appendix J)*

### Where to go next?

Depends on what you want to do!

You probably want to explore more of what REDscript does: [Language Reference](https://wiki.redmodding.org/redscript/language/native-types)

If you want to interact with the game, you mostly want to hook up: [How to create a hook](https://wiki.redmodding.org/redscript/getting-started/how-to-create-a-hook) *(Appendix C)*

Also checkout notable libraries, maybe they can help you towards your goal: [Libraries](https://wiki.redmodding.org/redscript/references-and-examples/libraries)

## Appendix C — How to create a hook

> **Source:** https://wiki.redmodding.org/redscript/getting-started/how-to-create-a-hook
> Created by [HJHughJanus](https://github.com/HJHughJanus) on github, copied here for easier maintainability.

### Example

***Goal:*** Ragdoll any NPC hit by a bullet.
***System:*** I need to find out how Cyberpunk 2077 handles bullets and damage → a look through the decompiled game scripts shows there is a class called „DamageSystem". This class looked up on Cyberdoc shows there is a function wihtin that class called „ProcessLocalizedDamage". Back in the decompiled game scripts the code of this function seems to handle a „hit event" and checking if the bullet hit the head or any weak spots. That is very close to my goal, so I will use this function for the hook.
***Functions:*** I want to ragdoll an NPC, so I will need a function to do that. I search on Cyberdoc for „ragdoll" and find something called „ApplyRagdollImpulseEvent". I search this function in the decompiled game scripts to find out how it is used.

First, I need to specify which system I want to use for injection, then specify the function.

```swift
@wrapMethod(DamageSystem)
private func ProcessLocalizedDamage(hitEvent: ref<gameHitEvent>) {
}
```

In this function I must now call the vanilla function first, so I don't overwrite any of the vanilla action – you can do this via the function `wrappedMethod(params)` (this one automatically calls the vanilla function).

```swift
@wrapMethod(DamageSystem)
private func ProcessLocalizedDamage(hitEvent: ref<gameHitEvent>) {
    wrappedMethod(hitEvent);
}
```

Then I copy some code from the vanilla function to handle some errors and set up my variables.

```swift
@wrapMethod(DamageSystem)
private func ProcessLocalizedDamage(hitEvent: ref<gameHitEvent>) {
    wrappedMethod(hitEvent);

    //variables
    let hitUserData: ref<HitShapeUserDataBase>;
    let hitShapes: array<HitShapeData> = hitEvent.hitRepresentationResult.hitShapes;

    //error handling and setting up hitUserData (copy & paste from original)
    if !hitEvent.attackData.GetInstigator().IsPlayer() {
      return;
    };

    if AttackData.IsAreaOfEffect(hitEvent.attackData.GetAttackType()) {
      return;
    };

    if ArraySize(hitShapes) > 0 {
      hitUserData = DamageSystemHelper.GetHitShapeUserDataBase(hitShapes[0]);
    };

    if !IsDefined(hitUserData) {
      return;
    };
}
```

Now my actual code can take effect. Since I found the „ApplyRagdollImpulseEvent" and looked up how it is used, I know this will not be done in one line. So, to keep the code in the wrapper function simple, I will write a separate function below which sets up the ragdolling for me.

```swift
@wrapMethod(DamageSystem)
private func RagdollNPC(target: ref<NPCPuppet>, pushForce: Float) -> Void {
  if IsDefined(target) {
    target.QueueEvent(CreateForceRagdollEvent(n"Debug Command"));
    if pushForce > 0.0 {
      GameInstance.GetDelaySystem(target.GetGame()).DelayEvent(target, CreateRagdollApplyImpulseEvent(target.GetWorldPosition(), Vector4.Normalize(target.GetWorldPosition()) * pushForce, 5.00), 0.10, false);
    };
  };
}
```

The complete wrapper:

```swift
@wrapMethod(DamageSystem)
private func ProcessLocalizedDamage(hitEvent: ref<gameHitEvent>) {
    //start vanilla function, so everything at least runs normally (even if the mod doesnt work)
    wrappedMethod(hitEvent);

    //variables
    let hitUserData: ref<HitShapeUserDataBase>;
    let hitShapes: array<HitShapeData> = hitEvent.hitRepresentationResult.hitShapes;

    //error handling and setting up hitUserData (copy & paste from original)
    if !hitEvent.attackData.GetInstigator().IsPlayer() {
      return;
    };

    if AttackData.IsAreaOfEffect(hitEvent.attackData.GetAttackType()) {
      return;
    };

    if ArraySize(hitShapes) > 0 {
      hitUserData = DamageSystemHelper.GetHitShapeUserDataBase(hitShapes[0]);
    };

    if !IsDefined(hitUserData) {
      return;
    };

    //actual mod code
    let npc: ref<NPCPuppet> = hitEvent.target as NPCPuppet;
    let npcID: StatsObjectID = Cast(npc.GetEntityID());
    if IsDefined(npc) {
      RagdollNPC(npc, 10.0);
    };
}
```

> *(The wiki shows a screenshot of the finished file here: https://wiki.redmodding.org/files/nFP83e2qwloaAVAhVb8p)*

This file I save and then put into `D:\PATH\TO\CYBERPUNK2077\r6\scripts` so the game will load it.

When I start the game, every NPC hit by a bullet should be ragdolled with a push.

### Where to go next?

Understand what kind hooks are available: [Hook Annotations](https://wiki.redmodding.org/redscript/language/hook-annotations) *(Appendix E)*

Find what to hook: [Things to hook](https://wiki.redmodding.org/redscript/getting-started/how-to-create-a-hook/things-to-hook) *(Appendix D)*

## Appendix D — Things to hook

> **Source:** https://wiki.redmodding.org/redscript/getting-started/how-to-create-a-hook/things-to-hook
> Published: Mar 31 2024 by mana vortex · Last documented edit: Jun 21 2026 by Zhincore
> **Note:** all signatures below are quoted verbatim from the wiki (originally from the mod *Addicted*, contributed by Roms1383) — including original quirks like the `OnCrafrtingPreview` typo and unparameterized `ref`s. Verify against NativeDB before use.

If you want to see an example of a hook, see the guide: [How to create a hook](https://wiki.redmodding.org/redscript/getting-started/how-to-create-a-hook) *(Appendix C)*

If you wanna know more about available hooks see the reference page: [Hook Annotations](https://wiki.redmodding.org/redscript/language/hook-annotations) *(Appendix E)*

### Where to find things to hook?

The best place to find what the game has to offer is [NativeDB](https://nativedb.red4ext.com), using the copy icon you can get a ready to use wrapMethod snippet.

If you want to know what you're wrapping under the hood, deep-dive into the decompiled scripts! They're included with the REDmod DLC in your game (`Cyberpunk 2077\tools\redmod\scripts`) and also on codeberg: https://codeberg.org/adamsmasher/cyberpunk

### Notable examples

The following section lists stuff you could commonly want to hook into (straight from the code of Addicted, thanks **Roms1383** for the contribution!)

#### Player Actions

After the player is spawned:

```swift
@wrapMethod(PlayerPuppet)
protected cb func OnMakePlayerVisibleAfterSpawn(evt: ref<EndGracePeriodAfterSpawn>) -> Bool { }
```

When a status effect is applied or removed

```swift
@wrapMethod(PlayerPuppet)
protected cb func OnStatusEffectApplied(evt: ref<ApplyStatusEffectEvent>) -> Bool
protected cb func OnStatusEffectRemoved(evt: ref<RemoveStatusEffect>) -> Bool
```

When the player does something

```swift
@wrapMethod(PlayerPuppet)
protected cb func OnAction(action: ListenerAction, consumer: ListenerActionConsumer) -> Bool
```

When the player interacts with an item

```swift
@wrapMethod(ItemActionsHelper)
public final static func ProcessItemAction(gi: GameInstance, executor: wref<GameObject>, itemData: wref<gameItemData>, actionID: TweakDBID, fromInventory: Bool) -> Bool
public final static func ProcessItemAction(gi: GameInstance, executor: wref<GameObject>, itemData: wref<gameItemData>, actionID: TweakDBID, fromInventory: Bool, quantity: Int32) -> Bool
```

When the player consumes a quickslot item

```swift
@wrapMethod(ItemActionsHelper)
public final static func ConsumeItem(executor: wref<GameObject>, itemID: ItemID, fromInventory: Bool) -> Void
```

When the player consumes an item from backpack

```swift
@wrapMethod(ItemActionsHelper)
public final static func PerformItemAction(executor: wref<GameObject>, itemID: ItemID) -> Void
```

When the player equips/unequips an item

```swift
@wrapMethod(EquipmentSystemPlayerData)
private final func UnequipItem(itemID: ItemID) -> Void
private final func UnequipItem(equipAreaIndex: Int32, opt slotIndex: Int32, opt forceRemove: Bool) -> Void
```

When the player equips Cyberware at a Ripperdoc

```swift
@wrapMethod(RipperDocGameController)
private final func EquipCyberware(itemData: wref<gameItemData>) -> Bool
```

#### Different menus

In the character creator *(listed as such in the wiki)*

```swift
@wrapMethod(ConsumeAction)
protected func ProcessStatusEffects(const actionEffects: script_ref<array<wref<ObjectActionEffect_Record>>>, gameInstance: GameInstance) -> Void
```

On equipment preview

```swift
@wrapMethod(inkPuppetPreviewGameController)
protected cb func OnPreviewInitialized() -> Bool
```

Photo mode

```swift
@wrapMethod(PhotoModePlayerEntityComponent)
private final func SetupInventory(isCurrentPlayerObjectCustomizable: Bool)
```

ESC menu

```swift
@wrapMethod(SingleplayerMenuGameController)
protected cb func OnInitialize() -> Bool
```

Weapon selection wheel (?)

```swift
@wrapMethod(DpadWheelGameController)
protected cb func OnInitialize() -> Bool
```

When receiving a message

```swift
@wrapMethod(GenericMessageNotification)
protected cb func OnInitialize() -> Bool
```

???

```swift
@wrapMethod(GenericMessageNotification)
protected cb func OnHandlePressInput(evt: ref<inkPointerEvent>) -> Bool
```

???

```swift
@wrapMethod(PopupsManager)
protected cb func OnPlayerAttach(playerPuppet: ref<GameObject>) -> Bool
```

When showing/hiding a custom popup

```swift
@addMethod(PopupsManager)
protected cb func OnShowCustomPopup(evt: ref<ShowCustomPopupEvent>) -> Bool
protected cb func OnHideCustomPopup(evt: ref<HideCustomPopupEvent>) -> Bool
```

#### BackpackMainGameController

```swift
@wrapMethod(BackpackMainGameController)
protected cb func OnInitialize() -> Bool
protected cb func OnItemDisplayClick(evt: ref<ItemDisplayClickEvent>) -> Bool
private final func NewShowItemHints(itemData: wref<UIInventoryItem>)
```

#### CraftingGarmentItemPreviewGameController

```swift
@wrapMethod(CraftingGarmentItemPreviewGameController)
protected cb func OnCrafrtingPreview(evt: ref<CraftingItemPreviewEvent>) -> Bool
```

#### EquipmentSystemPlayerData

```swift
@wrapMethod(EquipmentSystemPlayerData)
public final func OnAttach()
public func LockVisualChanges()
public func UnlockVisualChanges()
public final const func IsVisualSetActive() -> Bool
public final const func IsSlotOverriden(area: gamedataEquipmentArea) -> Bool
private final const func ShouldUnderwearBeVisibleInSet() -> Bool
private final const func ShouldUnderwearTopBeVisibleInSet() -> Bool
public final func OnRestored()
public final func OnQuestDisableWardrobeSetRequest(request: ref<QuestDisableWardrobeSetRequest>)
public final func OnQuestRestoreWardrobeSetRequest(request: ref<QuestRestoreWardrobeSetRequest>)
public final func OnQuestEnableWardrobeSetRequest(request: ref<QuestEnableWardrobeSetRequest>)
public final func EquipWardrobeSet(setID: gameWardrobeClothingSetIndex)
public final func QuestHideSlot(area: gamedataEquipmentArea)
public final func QuestHideSlot(area: gamedataEquipmentArea)
public final func QuestRestoreSlot(area: gamedataEquipmentArea)
private final func ClearItemAppearanceEvent(area: gamedataEquipmentArea)
private final func ResetItemAppearanceEvent(area: gamedataEquipmentArea)
private final func ResetItemAppearance(area: gamedataEquipmentArea, opt force: Bool)
```

#### gameuiInGameMenuGameController

```swift
@wrapMethod(gameuiInGameMenuGameController)
protected cb func OnInitialize() -> Bool
protected cb func OnPuppetReady(sceneName: CName, puppet: ref<gamePuppet>) -> Bool
protected cb func OnEquipmentChanged(value: Variant) -> Bool
protected cb func OnUninitialize() -> Bool
```

#### gameuiInventoryGameController

```swift
@wrapMethod(gameuiInventoryGameController)
protected cb func OnInitialize() -> Bool
protected cb func OnUninitialize() -> Bool
private final func SetupSetButton() -> Void
protected cb func OnWardrobeBtnClick(evt: ref<inkPointerEvent>) -> Bool
protected cb func OnWardrobePopupClose(data: ref<inkGameNotificationData>)
protected cb func OnBack(userData: ref<IScriptable>) -> Bool
protected cb func OnEquipmentClick(evt: ref<ItemDisplayClickEvent>) -> Bool
```

#### gameuiPhotoModeMenuController

```swift
@wrapMethod(gameuiPhotoModeMenuController)
protected cb func OnInitialize() -> Bool
protected cb func OnAddMenuItem(label: String, attribute: Uint32, page: Uint32) -> Bool
protected cb func OnShow(reversedUI: Bool) -> Bool
protected cb func OnSetAttributeOptionEnabled(attribute: Uint32, enabled: Bool) -> Bool
```

#### PhotoModeMenuListItem

```swift
@wrapMethod(PhotoModeMenuListItem)
private final func StartArrowClickedEffect(widget: inkWidgetRef)
```

#### inkInventoryPuppetPreviewGameController

```swift
@wrapMethod(inkInventoryPuppetPreviewGameController)
protected cb func OnInitialize() -> Bool
```

#### InventoryItemDisplayController

```swift
@wrapMethod(InventoryItemDisplayController)
public func Bind(inventoryDataManager: ref<InventoryDataManagerV2>, equipmentArea: gamedataEquipmentArea, opt slotIndex: Int32, opt displayContext: ItemDisplayContext, opt setWardrobeOutfit: Bool, opt wardrobeOutfitIndex: Int32) {
public func Bind(inventoryScriptableSystem: ref<UIInventoryScriptableSystem>, equipmentArea: gamedataEquipmentArea, opt slotIndex: Int32, displayContext: ItemDisplayContext)
protected func RefreshUI()
protected func NewUpdateRequirements(itemData: ref<UIInventoryItem>)
```

#### InventoryItemModeLogicController

```swift
@wrapMethod(InventoryItemModeLogicController)
private final func UpdateOutfitWardrobe(active: Bool, activeSetOverride: Int32)
protected cb func OnItemDisplayClick(evt: ref<ItemDisplayClickEvent>) -> Bool
protected cb func OnItemDisplayHoverOver(evt: ref<ItemDisplayHoverOverEvent>) -> Bool
private final func SetInventoryItemButtonHintsHoverOver(const displayingData: script_ref<InventoryItemData>, opt display: ref<InventoryItemDisplayController>)
private final func HandleItemClick(const itemData: script_ref<InventoryItemData>, actionName: ref<inkActionName>, opt displayContext: ItemDisplayContext, opt isPlayerLocked: Bool)
```

#### PhotoModePlayerEntityComponent

```swift
@wrapMethod(PhotoModePlayerEntityComponent)
private final func OnGameAttach()
private final func SetupInventory(isCurrentPlayerObjectCustomizable: Bool)
protected cb func OnItemAddedToSlot(evt: ref<ItemAddedToSlot>) -> Bool
```

#### QuestTrackerGameController

```swift
@wrapMethod(QuestTrackerGameController)
protected cb func OnInitialize() -> Bool
```

#### UIInventoryItem

```swift
@wrapMethod(UIInventoryItem)
public final func IsEquipped(opt force: Bool) -> Bool
public final func IsTransmogItem() -> Bool
public final static func Make(player: wref<PlayerPuppet>, transactionSystem: ref<TransactionSystem>, uiScriptableSystem: wref<UIScriptableSystem>) -> ref<UIInventoryItemsManager>
public final func IsItemEquippedInSlot(itemID: ItemID, slotID: TweakDBID) -> Bool
public final func IsItemTransmog(itemID: ItemID) -> Bool
```

#### WardrobeSetPreviewGameController

```swift
@wrapMethod(WardrobeSetPreviewGameController)
protected cb func OnInitialize() -> Bool
protected cb func OnPreviewInitialized() -> Bool
public final func RestorePuppetEquipment()
```

#### ComputerInkGameController (already wrapped by Virtual Atelier)

Check for it with this annotation:

```redscript
@if(ModuleExists("VirtualAtelier.Site"))
@if(!ModuleExists("VirtualAtelier.Site"))
```

```swift
@wrapMethod(ComputerInkGameController)
private final func ShowMenuByName(elementName: String) -> Void
private final func HideMenuByName(elementName: String) -> Void
```

#### ComputerControllerPS (already wrapped by Virtual Atelier)

```swift
@wrapMethod(ComputerControllerPS)
public final func GetMenuButtonWidgets() -> array<SComputerMenuButtonWidgetPackage>
```

#### ComputerMenuButtonController (already wrapped by Virtual Atelier)

```swift
@wrapMethod(ComputerMenuButtonController)
public func Initialize(gameController: ref<ComputerInkGameController>, widgetData: SComputerMenuButtonWidgetPackage) -> Void
```

#### BrowserController (already wrapped by Virtual Atelier)

```swift
@wrapMethod(BrowserController)
protected cb func OnPageSpawned(widget: ref<inkWidget>, userData: ref<IScriptable>) -> Bool
```

#### Consumables

When the consumable cooldown is over:

```swift
@wrapMethod(ConsumableTransitions)
protected final func ChangeConsumableAnimFeature(stateContext: ref, scriptInterface: ref, newState: Bool) -> Void {}
```

When the player heals themselves

```swift
@wrapMethod(UseHealChargeAction)
protected func ProcessStatusEffects(const actionEffects: script_ref<array<wref<ObjectActionEffect_Record>>>, gameInstance: GameInstance) -> Void
```

When the player uses a consumable

```swift
@wrapMethod(ConsumeAction)
protected func ProcessStatusEffects(const actionEffects: script_ref<array<wref<ObjectActionEffect_Record>>>, gameInstance: GameInstance) -> Void
```

#### Other stuff

When you skip time

```swift
@wrapMethod(TimeskipGameController)
private final func Apply() -> Void
```

## Appendix E — Hook Annotations

> **Source:** https://wiki.redmodding.org/redscript/language/hook-annotations

Hook annotations allow you to hook into the game functions, monitor or change how they behave and add your own functionality.

If you want to see how to create a hook, check following guide: [How to create a hook](https://wiki.redmodding.org/redscript/getting-started/how-to-create-a-hook) *(Appendix C)*

If you don't know what to hook see: [Things to hook](https://wiki.redmodding.org/redscript/getting-started/how-to-create-a-hook/things-to-hook) *(Appendix D)*

> ⚠️ **Warning:** Annotations **can't** be used on modded methods or classes and native functions (those are marked as native and defined outside of scripts).

> 💡 **Info:** You can now generate declaration for annotations using [NativeDB](https://nativedb.red4ext.com). You need to configure option *Clipboard syntax* to REDscript. You can click on the "copy" button of a function, pick a feature and it will copy the code in your clipboard.

### @wrapMethod(class)

**Hooks** into an existing method with the same name and parameters on a specified class.

Your function will execute instead of the original method whenever it is invoked, but you can still access the underlying method by using the `wrappedMethod(…)` identifier. You would typically invoke the wrapped method in your newly defined function and forward all the arguments unchanged to preserve it's original behavior, but you can also modify the arguments or the final return value if you wish.

Furthermore, this annotation can be applied multiple times to chain multiple functions that modify the same method. Each function in the chain wraps around the previous one. This helps to keep mods compatible even if they alter the same methods. For example, multiple mods can use this annotation to append new buttons to the main menu:

```swift
@wrapMethod(SingleplayerMenuGameController)
private func PopulateMenuItemList() {
  wrappedMethod(); // This will call the original PopulateMenuItemList
  this.AddMenuItem("BUTTON 1", n"OnDebug");
}

// You can use this annotation to chain multiple functions
@wrapMethod(SingleplayerMenuGameController)
private func PopulateMenuItemList() {
  wrappedMethod(); // This will run the previous function with this annotation
  this.AddMenuItem("BUTTON 2", n"OnDebug");
}

// The result will be two new buttons added to the main menu
```

> 💡 **Info:** When you use `wrappedMethod(…)` to call the original method, make sure to match the arguments for the correct overload of the method.
>
> Example of **WRONG** code:
>
> ```swift
> @wrapMethod(SingleplayerMenuGameController)
> private func PopulateMenuItemList() {
>   let menuItemCount: Int32 = 5;
>   // this will pass menuItemCount as an argument to the wrong overload of PopulateMenuItemList
>   wrappedMethod(menuItemCount); // WRONG!
> }
> ```

> 💡 **Info:** You should usually call `wrappedMethod(…)` in your wrapper function. However, you can use a conditional statement to decide when to call it if you don't need it in some situations.
>
> ```swift
> @wrapMethod(SingleplayerMenuGameController)
> private func PopulateMenuItemList() {
>   let menuItemCount: Int32 = 5;
>   if menuItemCount > 5 {
>     wrappedMethod(menuItemCount); // wrappedMethod(…) will not run because menuItemCount is not greater than 5
>   };
> }
> ```

### @addMethod(class)

Creates a new method and adds it to an existing class.

For example, you can write a new method to disassemble all junk items in your backpack and add it to the `BackpackMainGameController` class:

```swift
@addMethod(BackpackMainGameController)
private final func DisassembleAllJunkItems() {
    ...
}
```

### @replaceMethod(class)

Completely replaces the original method with your own.

If possible you should prefer to use `@wrapMethod(class)` for compatibility.

```swift
@replaceMethod(CraftingSystem)
private final func ProcessCraftSkill(xpAmount: Int32, craftedItem: StatsObjectID) {
    ...
}
```

> ⚠️ **Warning:** You can only use one `@replaceMethod` for each method. If you define more than one, only one of them will work. If you want to combine multiple changes to the same method, you should use the `@wrapMethod` annotation instead.

> 💡 **Info:** This annotation is compatible with `@wrapMethod`. It will always overwrite the original method and it will not affect the functions that wrap around it.

### @replaceGlobal()

Completely replaces the original global **function** with your own.

```swift
@replaceGlobal()
public static func CreateExpEvent(amount: Int32, type: gamedataProficiencyType) -> ref<ExperiencePointsEvent> {
    ...
}
```

### @addField(class)

Creates a new field and adds it to an existing class. For example, you can add a dummy field of type `Int32` to the `PlayerPuppet` class:

```swift
@addField(PlayerPuppet)
let dummy: Int32;
```

## Appendix F — REDscript in 2 minutes

> **Source:** https://wiki.redmodding.org/redscript/getting-started/how-to-start-redscripting/redscript-in-2-minutes

```swift
// redscript allows line comments
/* as well as block comments */

// it supports global functions
func add2(x: Int32, y: Int32) -> Int32 {
  return x + y;
}

// functions without a type annotation default to Void return type
func tutorial() {
  let x: Int32 = 10;
  // compiler can infer types for local variables, y will be Int32
  let y = 20;
  // it supports arithmetic
  let sum = x + y + 13;
  // as well as mutation
  let mutable = 0;
  mutable += 10;
  // numbers with decimal points default to type Float
  let num = 10.0;
  // you can cast between some types
  let uint: Uint8 = Cast(10);
  // array literals
  let arr = [1, 2, 3];
  // array iteration
  for item in arr {
    // logging and string operations
    Log("at " + ToString(item));
  }
}

// you can define your own classes
public class IntTuple {
  let fst: Int32;
  let snd: Int32;

  // you can define static member functions
  public static func Create(fst: Int32, snd: Int32) -> ref<IntTuple> {
    let tuple = new IntTuple();
    tuple.fst = fst;
    tuple.snd = snd;
    return tuple;
  }

  public func Swap() {
    let tmp = this.fst;
    this.fst = this.snd;
    this.snd = tmp;
  }
}

// you can replace existing in-game methods by specifying the class they belong to
@replaceMethod(CraftingSystem)
private final func ProcessCraftSkill(xpAmount: Int32, craftedItem: StatsObjectID) {
  // instantiate a class using the new operator
  let xpEvent = new ExperiencePointsEvent();
  xpEvent.amount = xpAmount * 100;
  xpEvent.type = gamedataProficiencyType.Crafting;
  GetPlayer(this.GetGameInstance()).QueueEvent(xpEvent);
}

// you can add new methods to existing classes as well
// they are visible to other code using the class
@addMethod(BackpackMainGameController)
private final func DisassembleAllJunkItems() -> Void {
  let items = this.m_InventoryManager.GetPlayerItemsByType(gamedataItemType.Gen_Junk);
  let i = 0;
  for item in items {
    ItemActionsHelper.DisassembleItem(this.m_player, InventoryItemData.GetID(item));
  };
  // some methods require CName literals, they need to be prefixed with the n letter
  this.PlaySound(n"Item", n"OnBuy");
}

// you can trigger calls when game functions are called
@wrapMethod(CraftingSystem)
private final func ProcessCraftSkill(xpAmount: Int32, craftedItem: StatsObjectID) {
  // this calls the original function. Don't omit this - use replaceMethod instead!
  wrappedMethod(xpAmount, craftedItem);

  // you can now do your own stuff.
  // Or even do your own stuff _first_, modify the parameters passed to the
  // original call.
}
```

### Are you ready to start?

Prepare your game and IDE: [Setup](https://wiki.redmodding.org/redscript/getting-started/setup)

After that let's roll: [How to start REDscripting](https://wiki.redmodding.org/redscript/getting-started/how-to-start-redscripting) *(Appendix B)*

## Appendix G — Redscript Wiki full page index

> **Source:** https://wiki.redmodding.org/redscript/llms.txt (the wiki's own machine-readable index, fetched 2026-09-01). Any of these pages can be fetched natively as Markdown by appending `.md` to the URL.

- [Home](https://wiki.redmodding.org/redscript/home.md)
- [Setup](https://wiki.redmodding.org/redscript/getting-started/setup.md) — Preparations for REDscripting.
- [Setup for VSCode](https://wiki.redmodding.org/redscript/getting-started/setup/setup-for-vscode.md)
- [Setup for JetBrains IDEs](https://wiki.redmodding.org/redscript/getting-started/setup/setup-for-jetbrains-ides.md)
- [How to start REDscripting](https://wiki.redmodding.org/redscript/getting-started/how-to-start-redscripting.md) *(Appendix B)*
- [REDscript in 2 minutes](https://wiki.redmodding.org/redscript/getting-started/how-to-start-redscripting/redscript-in-2-minutes.md) *(Appendix F)*
- [How to create a hook](https://wiki.redmodding.org/redscript/getting-started/how-to-create-a-hook.md) *(Appendix C)*
- [Things to hook](https://wiki.redmodding.org/redscript/getting-started/how-to-create-a-hook/things-to-hook.md) *(Appendix D)*
- [Data Types](https://wiki.redmodding.org/redscript/language/native-types.md) — Built-in types available in the game runtime.
- [Strings](https://wiki.redmodding.org/redscript/language/strings.md)
- [Intrinsics](https://wiki.redmodding.org/redscript/language/intrinsics.md)
- [Loops](https://wiki.redmodding.org/redscript/language/loops.md)
- [Hook Annotations](https://wiki.redmodding.org/redscript/language/hook-annotations.md) *(Appendix E)*
- [Modules](https://wiki.redmodding.org/redscript/language/modules.md)
- [Advanced Features](https://wiki.redmodding.org/redscript/language/advanced-features.md)
- [Conditional compilation](https://wiki.redmodding.org/redscript/language/advanced-features/conditional-compilation.md)
- [Configurable user hints](https://wiki.redmodding.org/redscript/language/advanced-features/configurable-user-hints.md)
- [Utility functions](https://wiki.redmodding.org/redscript/language/utility-functions.md)
- [Math](https://wiki.redmodding.org/redscript/language/utility-functions/math.md) · [Random](https://wiki.redmodding.org/redscript/language/utility-functions/random.md) · [Utilities](https://wiki.redmodding.org/redscript/language/utility-functions/utilities.md)
- [Logging](https://wiki.redmodding.org/redscript/references-and-examples/logging.md)
- [Libraries](https://wiki.redmodding.org/redscript/references-and-examples/libraries.md) — useful Redscript libraries/plugins
- [Scriptable systems](https://wiki.redmodding.org/redscript/references-and-examples/scriptable-systems.md) — run your code along with the game
- [Scriptables comparison](https://wiki.redmodding.org/redscript/references-and-examples/scriptable-systems/scriptables-comparison.md) — ScriptableSystem vs. ScriptableService
- [Common Patterns](https://wiki.redmodding.org/redscript/references-and-examples/common-patterns.md)
- [Safe downcasting](https://wiki.redmodding.org/redscript/references-and-examples/common-patterns/safe-downcasting.md) · [Class constructors](https://wiki.redmodding.org/redscript/references-and-examples/common-patterns/class-constructors.md) · [Hash maps](https://wiki.redmodding.org/redscript/references-and-examples/common-patterns/hash-maps.md) · [Heterogeneous array literals](https://wiki.redmodding.org/redscript/references-and-examples/common-patterns/heterogeneous-array-literals.md) · [DelaySystem and DelayCallback](https://wiki.redmodding.org/redscript/references-and-examples/common-patterns/delaysystem-and-delaycallback.md) · [Generic callbacks](https://wiki.redmodding.org/redscript/references-and-examples/common-patterns/generic-callbacks.md) · [Persistence](https://wiki.redmodding.org/redscript/references-and-examples/common-patterns/persistence.md)
- [UI Scripting](https://wiki.redmodding.org/redscript/references-and-examples/ui-scripting.md) · [Logging Widget Trees](https://wiki.redmodding.org/redscript/references-and-examples/ui-scripting/logging-widget-trees.md) · [Popups](https://wiki.redmodding.org/redscript/references-and-examples/ui-scripting/popups.md)
- [Gameplay](https://wiki.redmodding.org/redscript/references-and-examples/gameplay.md) · [Weapons](https://wiki.redmodding.org/redscript/references-and-examples/gameplay/weapons.md) · [Vehicle system](https://wiki.redmodding.org/redscript/references-and-examples/gameplay/vehicle-system.md) · [Sleeping and Skipping Time](https://wiki.redmodding.org/redscript/references-and-examples/gameplay/sleeping-and-skipping-time.md)
- [Community](https://wiki.redmodding.org/redscript/help/community.md)
- [Troubleshooting](https://wiki.redmodding.org/redscript/help/troubleshooting.md)

## Appendix H — Finding and Reading Log Files

> **Source:** https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-users/user-guide-troubleshooting/finding-and-reading-log-files
> Last documented update: January 19th, 2026 by minnierylands

This section has a list of log files by framework. If you've arrived here from one of the troubleshooting channels on [Discord](https://discord.gg/redmodding), the file you're supposed to find is most likely in this list.

### A List Of Framework Logfiles

> 💡 The paths below are given **relative** to your **Cyberpunk 2077 install directory** (the directory where your game is installed — most likely called `Cyberpunk 2077`; contains the folders archive, bin, engine… and the REDprelauncher.exe).

| Name of framework | Path to log file |
|---|---|
| redscript | `r6\logs\redscript_rCURRENT.log` |
| red4ext | `red4ext\logs\red4ext.log` |
| ArchiveXL | `red4ext\plugins\ArchiveXL\ArchiveXL.log` |
| TweakXL | `red4ext\plugins\TweakXL\TweakXL.log` |
| Cyber Engine Tweaks | `bin\x64\plugins\cyber_engine_tweaks\cyber_engine_tweaks.log` |
| REDmod | `tools\redmod\bin\REDmodLog.txt` |

### Finding The Log Files

If you don't want to download and run script files from the internet, you can complete the steps by hand (below). Otherwise:

1. Go to DocPresto's [github repository](https://github.com/DoctorPresto/Cyberpunk-Helper-Scripts/blob/main/FindAllErrors.bat) and click the download button — this downloads a .bat script (it should be called `findAllErrors.bat` or similar).
2. Move it to your Cyberpunk game folder.
3. Double-click it. The script will show you two options:
   1. **Option 1 (recommended): Delete all old log files** — Type 1 and press Enter; the script deletes all old log files. Wait until the game has started, do whatever you need to do to make your problem appear, then start the script again.
   2. **Option 2: Scan log files** — The script scans your cyberpunk directory and opens a .txt file with anything it finds, separated by file.

### Alternatively: By Hand

Browse to your Cyberpunk game folder and use the windows search to search for `*.log`.

> ⚠️ Make sure to include the asterisk and the dot: `*.log`, as you will otherwise see files you don't care about. Run this in the game's root folder, unless you have already narrowed down the problem (e.g. if it's a CET mod, you can run this search in `bin\x64\plugins\cyber_engine_tweaks`).

You can sort the result list by `file size`, `name`, or `date modified`. With a few exceptions, log files **have the name of their mod**. If they don't, check what folder they're in.

### There's Too Many Of Them!

If you're drowning in log files, you can **delete or remove** them. Don't worry, they will be re-created on next launch.

> 🔥 **Danger:** Don't delete anything that isn't Type: `Text Document` ending in `.log`! Doing that will break other mods or even your entire install.

Now, restart your game and do whatever you did to make the error appear. Then, search the Cyberpunk directory for `*.log` again.

### Finding The Relevant Log File

You can ignore files that:

- Have a `date modified` older than your last game launch — they won't have any information about your problem
- Have a size of 0 — they're empty, the mod in question never initialized.

1. Sort the files by `size` (if you just deleted them) or by `date modified` (if you didn't)
2. Open each of the files in a text editor (such as Notepad). The relevant information will be at the very bottom.
3. You are looking for lines with `error` or `warning`:
   1. If the log file doesn't have any, ignore it. Close it and proceed to the next file.
   2. You found errors: Congratulations, you've found at least silver.
   3. You found warnings: These *might* indicate that you're on to something, but don't let them panic you. If the mod is doing what it should, just ignore them.

### Making Sense Of Them

**Error** — there's definitely something going on here, you're on the right track!

```
[2023-04-15 12:04:18.956] [error] |Something| Some Explanation
[2023-04-14 20:28:18 UTC+01:00] [1234] [ErrorSource]  DoSomething(): Error ! Some Explanation: Some Details
```

An error in the log files almost always means something exploded in a way nobody has planned for.

- If the file is **directly** in `bin\x64\plugins\cyber_engine_tweaks`, that means CET is broken and you need to troubleshoot it.
- If the file is **in a subfolder** of `bin\x64\plugins\cyber_engine_tweaks`, you have found a broken mod, but CET mods won't break the game. In this case, treat it like a warning.
- If the log is anywhere else, you have found something to troubleshoot.

**Warning** — if the mod with the warnings is working, you can ignore them. If the game is crashing or if you can't find any errors, try the bisect method or troubleshoot it and hope you're lucky.

The most notable one:

*Field with this name is already defined*

```
[WARN - Thu, 13 Apr 2023 21:54:13 +0200] At Path\to\Cyberpunk 2077\r6\scripts\something.reds:1234:1:
@addField(inkScrollArea)
^^^
field with this name is already defined in the class, this will have no effect
```

This **might** indicate that a Redscript mod is loaded twice. Search the Cyberpunk root folder for the mod name and make sure you have no duplicates. If you're uncertain about this, try the bisect method on your `r6` folder.

## Appendix I — Red Hot Tools: Hot Reload

> **Source:** https://wiki.redmodding.org/cyberpunk-2077-modding/for-mod-creators-theory/modding-tools/redhottools/rht-hot-reload
> Published: Aug 18 2024 by mana vortex · Last documented edit: Aug 18 2024 by mana vortex

This page describes Red Hot Tools's **Hot Reload mechanism**.

### How it works

Although there is a CET overlay, Hot Reload is fully integrated with Wolvenkit and Visual Studio Code — you don't have to do anything except pushing the right button.

#### The theory

As you know, Cyberpunk 2077 loads its mods from `archive/pc/mod`. While you run around in Night City, it will keep them open and use the files inside as it needs them.

> 💡 As far as the game is concerned, the `.archive` files never change.

By placing `.archive`s inside the `hot` folder, you put them under the control of RHT, which will add them to the game's internal pool of never-changing content.

#### But the folder is always empty!

That's because RHT moves the file into `mods` and splices them into the game's resource pool.

> 💡 Don't worry if your files disappear from `hot`, that means everything is working as intended.

#### But my changes don't show up!

Red Hot Tools invalidates the game's resources and loads your changes, but things that are already spawned won't be affected. Here is how you can trigger change detection:

- Loading a save (always works)
- Spawning a new copy of your item via CET and equipping that (usually works)
- Despawning and respawning the NPC or world entity you're modifying (usually works)
- Respawn the UI widget (usually works)
- Unequipping and re-equipping your item (sometimes works)

### Integrations

**Wolvenkit:** Simply push the "Hot Reload" button in your toolbar.

**Visual Studio Code:** You can download the RHT plugin `red-hot-vscode-x.x.x.vsix` from [github](https://github.com/psiberx/cp2077-red-hot-tools/releases/). Install the extension via Extension Manager's `...` menu (`Install from VSIX...`) and restart VScode. You can then run the "Hot Reload" actions from the command palette (`Ctrl+Shift+P`).

### The CET overlay

Hot Reload is integrated with [Cyber Engine Tweaks](https://wiki.redmodding.org/cyber-engine-tweaks/). Depending on your workflow, you don't need these buttons.

- **Archives:** Here, you can manually trigger a reload of archive extensions (read: `.xl` files). You only have to do this if you edit an .xl file in `archive/pc/mods`.
  > ⚠️ Pushing the button will not reload `.archive` files. RHT will do that automatically by watching the `hot` folder.
- **Scripts:** Here, you can manually trigger a reload. *(You can do this by running "Hot Reload Scripts" from Visual Studio Code)*
- **Tweaks:** Here, you can manually trigger a reload. *(You can do this by running "Hot Reload Scripts" from Visual Studio Code)*

## Appendix J — red-cli

> **Source:** https://github.com/rayshader/cp2077-red-cli (repo `README.md`, branch `master`)
> Repo status as of 2026-09-01: v0.5.0 (Jun 15 2025) · supports Cyberpunk 2077 v2.3 · 7 stars · 70 commits · written in Dart

# Red CLI

A tool to bundle scripts of a mod for Cyberpunk 2077.

Usage: `red-cli <command> [arguments]`

Global options:

```
-h, --help    Print this usage information.
```

Available commands:

```
  bundle    Bundle scripts.
  install   Install scripts in game's directory.
  watch     Watch scripts to hot reload them automatically in game's directory.
  pack      Pack scripts in an archive for release (include bundle step).
```

Run `red-cli help <command>` for more information about a command.

## Installation

1. Download [latest release](https://github.com/rayshader/cp2077-red-cli/releases/latest).
2. Extract archive somewhere in your system.
3. Optionally rename `red-cli.exe` to `red.exe`.
4. Add path where you put the executable in your environment variable `PATH`.
5. Open a terminal and run:

```shell
red-cli
```

It should show usage information if it is installed correctly.

## Configure your project

This tool uses a JSON file to configure and work with your environment. You must put the file `red.config.json` in the root directory of your project. The content should look like this:

```json5
{
  "name": "<name>",
  "version": "<semver>",
  "license": true,
  "game": "<path-to-game>",
  "stage": "<path-of-bundle>",
  "scripts": {
    "redscript": {                        // Define only if you use redscript
      "debounceTime": 3000,
      "src": "<path-to-scripts>",
      "output": "<path-to-redscript>",
      "storage": "<path-to-storage>"      // Optional, when using RedFileSystem
    },
    "cet": {                              // Define only if you use CET
      "src": "<path-to-scripts>",
      "output": "<path-to-cet>"
    }
  },
  "plugin": {                             // Define only if you build a RED4ext plugin
    "debug": "build\\Debug\\",
    "release": "build\\Release\\"
  }
}
```

| Field | Required | Default | Description |
|---|---|---|---|
| name | yes | | Name of your mod. It will be used as a folder name too. |
| version | no | `"0.1.0"` | Version of your mod. It will be included in the bundle of your scripts. |
| license | no | `false` | `true` to add LICENSE file, from the root directory, when packing a release. |
| game | no | *auto-detect path* | Absolute path to `Cyberpunk 2077` directory. You can omit or leave empty this field to auto-detect the path (Steam, GOG, Epic). |
| stage | no | `"stage\"` | Path to output bundle of your scripts, relative to the root directory of your project. Temporary directory to allow red-cli to prepare and bundle files. |
| watchTime | no | 0 | Total amount of time recorded when using watch command. You should leave this value as-is. |
| scripts.redscript | no | | **Required when `scripts.cet` is not defined.** |
| scripts.redscript.debounceTime | no | 3000 | Amount of time to debounce between new type checks and triggering a hot reload (in milliseconds). Minimum is 1000ms. See watch command. |
| scripts.redscript.src | yes | | Relative path of your scripts (.reds). |
| scripts.redscript.output | no | `"r6\scripts\"` | Relative path of Redscript to install your bundle in game's directory. `name` will be appended for you (e.g. `"r6\scripts\<name>"`). |
| scripts.redscript.storage | no | | Relative path of files for RedFileSystem storage. |
| scripts.cet | no | | **Required when `scripts.redscript` is not defined.** |
| scripts.cet.src | yes | | Relative path of your scripts (.lua). |
| scripts.cet.output | no | `"bin\x64\plugins\cyber_engine_tweaks\mods\"` | Relative path of CET to install your scripts in game's directory. `name` will be appended for you. |
| plugin | no | | Only when making a RED4ext plugin |
| plugin.debug | yes | | Relative path of RED4ext plugin build in Debug mode (using `"<name>.dll"`). |
| plugin.release | yes | | Relative path of RED4ext plugin build in Release mode (using `"<name>.dll"`). |

## Usage

If you're using a custom game's path, you can configure an environment variable instead. This is convenient to avoid pushing your local game's path in `red.config.json` when versioning your project.

Define a path in `REDCLI_GAME` environment variable, red-cli will use it instead. Reading game's path is done in this order:

1. environment variable
2. `game` key in `red.config.json`
3. auto-detect path (Steam, GOG, Epic)

### Bundle

> **NOTE:** This feature is redscript only.

You can bundle your scripts like this:

```shell
red-cli bundle
```

It will merge scripts per module. It is useful to reduce the number of files when releasing your project. This step can be used with the `install` command. It is always enabled with the `pack` command.

Example with the following scripts:

```swift
// Awesome.reds

module Awesome

// ...
```

```swift
// Model.reds

module Awesome.Data

// ...
```

It will be bundled as:

```swift
// Awesome.reds

module Awesome

// Code of all scripts declared in module Awesome.
// It will include distinct `import` statements too.
```

```swift
// Awesome.Data.reds

module Awesome.Data

// Code of all scripts declared in module Awesome.Data.
// It will include distinct `import` statements too.
```

If you have scripts declared in the global scope (without using `module <name>` statement), it will be bundled as:

```swift
// Awesome.Global.reds

// Code of all scripts declared in global scope.
// It will include distinct `import` statements too.
```

You can find an example in the [test/ folder](https://github.com/rayshader/cp2077-red-cli/tree/master/test) of this repository.

### Install

You can install your scripts in the game's directory with a simple command, from your project's directory:

```shell
red-cli install
```

- install redscript files in `<game>\r6\scripts\<name>` (when configured).
- install RedFileSystem files in `<game>\r6\storages\<name>\` (when configured).
- install CET files in `<game>\bin\x64\plugins\cyber_engine_tweaks\mods\<name>` (when configured).
- install RED4ext library in `<game>\red4ext\plugins\<name>\<name>.dll` (when configured).

It will run in `debug` mode by default to include test scripts.

You can use option `--bundle` to bundle your scripts before installing them. It will show you what it will look like when releasing your project with the `pack` command. You should not use this option when debugging, as it will be harder to debug compilation errors.

> **NOTE:** If option `plugin` is enabled, it will silently fail to install the DLL while the game is running. All scripts will be installed anyway.

### Watch

> **NOTE:** This feature is redscript only for now.

This command will automatically:

1. Detect changes in scripts (.reds)
2. Install changes in game's directory
3. Test type checks are successful (using [Redscript Language Server](https://github.com/jac3km4/redscript-ide)) *(Appendix N)*
4. Trigger a hot reload (using [Red Hot Tools](https://github.com/psiberx/cp2077-red-hot-tools/))

You can now switch back to the game, scripts are already reloaded.

This process will run continuously until you stop it using `CTRL + C`. This feature is similar to what is available in popular frameworks like Angular, React, Vue, Flutter, and others.

To prevent spamming the game engine to hot reload scripts, a debounced time setting is used. It will wait for `debounceTime` (in milliseconds) until no new type checks are emitted by the Redscript Language Server, to finally trigger a hot reload. This setting can be configured in `red.config.json` to your convenience. If the game engine is already hot reloading, it will not trigger again and wait until the next changes.

> **TIP:** This command will record the watch time and increment it in `red.config.json`. It keeps track of the time you spent working on your mod.

#### Advanced configuration

In order to detect type checks successfully, a `.redscript-ide` must be present in the folder / workspace of your project. This is used by the Redscript Language Server. By default, `red-cli` will prompt you to create the file if it is not present. It will be configured such as RLS emits the file `.reds-ready` when type checks successfully (after saving a file with VS Code). If you wish, or if you already generated this file in your project, you'll need to define the following TOML key, so `red-cli` knows which file to watch for changes when type checks successfully:

```toml
[[hooks.successful_check]]
create_file = "{workspace_dir}\\.reds-ready"
```

`{workspace_dir}` will be interpreted as the current working directory where `red-cli` is executed. You can use an absolute path instead.

### Pack

```shell
red-cli pack
```

It will prepare an archive with scripts / files / plugin, ready to release to users:

- add bundled redscript files (when configured)
- add RedFileSystem files (when configured)
- add CET files (when configured)
- add RED4ext library (when configured)

This is what it should look like with the example you can find in [test/](https://github.com/rayshader/cp2077-red-cli/tree/master/test):

```
Awesome-0.1.0.zip
|-- bin\
    |-- x64\
        |-- plugins\
            |-- cyber_engine_tweaks\
                |-- mods\
                    |-- Awesome\
                        |-- modules\
                            |-- gui.lua
                        |-- init.lua
|-- r6\
    |-- scripts\
        |-- Awesome\
            |-- Awesome.Data.reds
            |-- Awesome.Global.reds
            |-- Awesome.reds
            |-- Awesome.Services.reds
    |-- storages\
        |-- Awesome\
            |-- test.json
|-- red4ext\
    |-- plugins\
        |-- Awesome\
            |-- Awesome.dll
```

## Questions

If you have a bug, please fill an [issue](https://github.com/rayshader/cp2077-red-cli/issues).
If you have questions or feedback, don't hesitate to ask on [Discord](https://discord.com/channels/717692382849663036/1254464502968356965).

## Appendix K — Codeberg decompiled-scripts mirror

> **Source:** https://codeberg.org/adamsmasher/cyberpunk (repo landing page, viewed 2026-09-01)

**What it is** (per the [redmodding wiki](https://wiki.redmodding.org/cyber-engine-tweaks/resources)): *"Decompiled game scripts: These are the game's scripts decompiled to redscript. Extremely useful for understanding how functions work under the hood, game systems and classes interact with each other and what classes and functions are available."*

**Repo stats (2026-09-01):** 22 stars · 18 forks · 39 commits · 4 branches · 18 tags · 150 MiB · language: Swift (100%, syntax-highlighting convention for the Swift-like redscript syntax)

**Top-level layout (branch `master`):**

| Path | Latest commit | Date |
|---|---|---|
| `core/` | 2.31 | 2025-11-12 |
| `cyberpunk/` | 2.31 | 2025-11-12 |
| `exec/` | v2.02 | 2023-11-13 |
| `samples/` | Update decompiler | 2024-09-13 |
| `tests/` | Update decompiler | 2024-09-13 |
| `orphans.swift` | 2.31 | 2025-11-12 |

Latest commit: "2.31" by Reece Sheppard ([flibdev](https://codeberg.org/flibdev)) — i.e. the scripts are current through game patch **2.31**.

> **Note:** the actual script definitions (thousands of files, 150 MiB) are not embedded in this reference — that's what NativeDB and this mirror are for. Browse it online, or use the copy shipped with the REDmod DLC at `Cyberpunk 2077\tools\redmod\scripts`.

## Appendix L — NativeDB

> **Source:** https://nativedb.red4ext.com/readme (NativeDB v2.1.0, game data v2.31)
> NativeDB is an **interactive web application** (all RTTI definitions of Cyberpunk 2077) — the database itself cannot be meaningfully embedded in a document. Its readme, converted in full:

# NativeDB

## Introduction

This application contains all definitions of Cyberpunk 2077 as found with RTTI. You can search for enums, bitfields, classes, structs and global functions. For each classes and structs, you will find a list of their properties and functions. Furthermore, you can explore parent / child inheritance of classes and structs. Keep reading to learn more about some features.

## Search

You can search in this database to filter enums, bitfields, classes, structs and functions. The list on the left will update itself as you type in. You can write multiple words to query content with an AND-like operation. You can write native and/or script names (also called aliases). It will search for both anyway. Search is always case-insensitive.

You can use `*` to create queries such as:

- `AI*task` : starts with `AI` and ends with `task`.
- `money*` : starts with `money`.
- `*ID` : ends with `ID`.
- `*task*` : this is useless and the same as `task` alone.

On the opposite, you can search for an exact match by turning strict mode on ☑. It works with options below too.

You can choose what your query will search for. The *tune* (⚙) icon provides a few options:

- **Name:** default, query will run on the name of enums, bitfields, classes, structs and global functions.
- **Property:** query will run on the name of properties in classes and structs.
- **Function:** query will run on the name of functions in classes, structs and global functions.
- **Usage:** query will run on the name of types in classes, structs and global functions.

When you select property / function / usage, it will automatically filter the content of the class / struct you visit. You can show back all properties / functions by clicking on the search button.

In the top-right corner of the page you visit, there is a search button. You can use it to automatically fill the search field with the name of the class / struct / enum / bitfield. It will also select the option Usage for you. This is a shortcut to quickly filter items in the left panel by usage.

You can see items, in the left panel, with a darker color to tell you "there is nothing to see". Whether its a class or a struct, it means there is no properties nor functions. However, it might still inherit from parents and / or be inherited by children. You can change this behavior in the settings.

## Navigate

You can easily navigate between definitions by clicking on their name. It won't work with primitive types such as Float, CName, etc.

A badge is a letter within a circle. It conveys information regarding metadata for functions, classes, etc. You can hover them to learn the exact meaning. Basically the letter is the letter of the first word with N for native, A for abstract, etc. The visibility of a property / function will be shown using colors (public / protected / private).

All definitions are using native names like `vehicleBaseObject`. But some also contains an alias name from scripts like `VehicleObject`. If you select *Redscript* as a code syntax in Settings, it will show aliases when possible. Independently of this option, the name will be highlighted to indicate there is a native / alias name. You can hover the name to show it in a tooltip, and click on it to copy the name in your clipboard.

Properties and functions are sorted by visibility first (public > protected > private) and then alphabetically.

Functions are defined with a (short) name and a full name. Most of the time, both are equivalent, but not always. When a function is defined with a different full name, it will be highlighted. This is useful if you are writing a mod with C++ or Lua. In both languages, you may have to use the full name. You can get it by clicking on a function's name to copy the full name to your clipboard.

List of shortcuts you should know about to improve your experience:

- CTRL + CLICK / ⌘ + CLICK / Middle Mouse Button to open the page of a definition in a new tab / window.
- U + CLICK to use the search-by-usage feature on a definition's name.

Finally, you can customize other behaviors of your navigation in the settings.

## Share

You can reference any part of this database using the URL in your browser. All links are unique and will always point to the same content. You can also directly reference a function of a class / struct. You should use the share icon when present to copy a more user-friendly link. By default, it will format the link using Markdown syntax. You can change this in the settings.

## Bookmarks

You can bookmark any enum, bitfield, class, struct or global function. Use the bookmark icon to bookmark / un-bookmark. You can take a look at all your bookmarks on the bookmarks page.

## Grab code

You can generate code to your clipboard for different languages to quickly use special features. You can use the copy icon which is present for all functions. You can change the option *Clipboard syntax* with the language you are coding with in Settings.

A context menu allows you to pick the kind of code you want. For all languages, it will provide the following options:

- **Copy prototype:** of the function like seen in webapp (without breaks).
- **Copy call:** of the function to use it in your code.

When option *Clipboard syntax* is *Redscript*:

- **Copy wrapMethod:** append a new function on top of an existing function.
- **Copy replaceMethod:** replace implementation of a function.
- **Copy replaceGlobal:** replace implementation of a global function.

When option *Clipboard syntax* is *Lua · CET*:

- **Copy Observable:** listen just before the execution of a function.
- **Copy ObservableAfter:** listen after the execution of a function.
- **Copy Override:** override implementation of a function.
- **Copy NewProxy:** listen for game's script events.

You can learn more about these features for [Redscript](https://wiki.redmodding.org/redscript/language/hook-annotations) and [CET](https://wiki.redmodding.org/cyber-engine-tweaks/cet-functions/observers) on the wiki. *(Note: the Redscript link in NativeDB's readme is stale — the current page is [/redscript/language/hook-annotations](https://wiki.redmodding.org/redscript/language/hook-annotations), i.e. Appendix E.)*

## Documentation

You can see documentation for classes, structs and their functions. It is read-only when browsing from NativeDB.

By default, when the body of a class / struct is documented (same with functions), it will be visible. If you want to only show documentation when you need it, you can change the option "Show / hide documented classes, structs and functions by default." in the page Settings. You can then toggle documentation with the info icon.

Documentation is stored using [GitBook](https://wiki.redmodding.org/nativedb-documentation). A custom format and syntax is implemented to reference other definitions in NativeDB. GitBook also provides everything to contribute and write documentation, for free. You can contribute (like fix a mistake, a typo, add a behavior you discovered while digging) using GitBook's editor. You can start by [reading these guides](https://wiki.redmodding.org/nativedb-documentation/contributing). It provides enough information about the process to help the community too.

## Themes

You can manually switch the appearance of this application between light and dark mode. By default, it will follow your system preferences. Finally, you can customize the appearance of the code using pre-defined themes. You can find them in the toolbar, with IDE-like themes.

## Appendix M — The redscript compiler (jac3km4/redscript)

> **Source:** https://github.com/jac3km4/redscript (repo `README.md`, branch `master`)
> Repo status as of 2026-09-01: Rust · 511 stars · 42 forks · author: jekky (jac3km4), the creator of the redscript language
> **Note:** this is the toolchain that powers REDscript modding — the wiki, NativeDB snippets and everything else in this reference describes *this* language.

### REDscript

REDscript is a statically-typed, object-oriented programming language designed for developing scripts for the REDengine, CD Projekt's game engine used in Cyberpunk 2077. If you want to learn more about the language, visit the [official wiki](https://wiki.redmodding.org/redscript).

### Installation

To compile your scripts automatically on game startup, follow the instructions for your platform below.

**Windows**

- Download the `redscript-v{version}-windows.zip` archive from the [latest release](https://github.com/jac3km4/redscript/releases/latest).
- Extract it into the main `Cyberpunk 2077` directory.
- When you start the game, successful setup can be confirmed with logs appearing in `Cyberpunk 2077/r6/logs/redscript_rCURRENT.log`.

**MacOS (non-Wine)**

- Download the `redscript-v{version}-macos.zip` archive from the [latest release](https://github.com/jac3km4/redscript/releases/latest).
- Extract it into the main `Cyberpunk 2077` directory:

  ```bash
  unzip ~/Downloads/redscript-v*-macos.zip -d "/Applications/Cyberpunk 2077"
  ```

- MacOS automatically quarantines binaries downloaded from the internet so you need to remove them from the quarantine manually:

  ```bash
  xattr -r -d com.apple.quarantine "/Applications/Cyberpunk 2077/engine/tools"
  ```

- The game currently does not compile scripts on startup, so in order to actually compile the scripts you can use the bundled script to start the game:

  ```bash
  "/Applications/Cyberpunk 2077/launch_modded.sh"
  ```

### Editor Support

REDscript provides extensive editor tooling, including a language server and a debugger that integrate with many popular editors such as VSCode, neovim, IntelliJ IDEA, Zed, and Helix. For detailed setup instructions, check out the [REDscript IDE repository](https://github.com/jac3km4/redscript-ide) *(Appendix N)*.

### Project Structure

This project includes various tools for working with REDscript, such as a compiler, a decompiler, and a formatter. These are organized as modular Rust crates located in the `crates` directory:

- **`cli`** — Exposes a command-line interface serving as the entry point for all tools in this project.
- **`compiler/frontend`** — Performs static analysis on REDscript syntax, lowering it to an intermediate representation.
- **`compiler/backend`** — Generates bytecode from the intermediate representation and handles monomorphization for generic functions and types.
- **`compiler/api`** — Provides a high-level API for interacting seamlessly with the compiler.
- **`decompiler`** — Decompiles bytecode back into REDscript source code.
- **`io`** — Reads and writes binary files in the native REDengine format.
- **`scc/cli`** — Exposes a CLI that acts as a drop-in replacement for the original compiler made by CD Projekt.
- **`scc/capi`** — Exposes a C API with an interface similar to the `scc` CLI, but with some additional capabilities like source mapping.
- **`scc/shared`** — Contains common code used across the scc C API and CLI.
- **`syntax/ast`** — Defines the Abstract Syntax Tree (AST) for REDscript.
- **`syntax/formatter`** — Formats REDscript source code according to configuration.
- **`syntax/parser`** — Parses REDscript source code into the AST.
- **`dotfile`** — Parses the configuration `.redscript` file.

*(The README also includes a component diagram image, omitted here.)*

## Appendix N — redscript-ide: language server & debugger

> **Source:** https://github.com/jac3km4/redscript-ide (repo `README.md`, branch `master`)
> Author: jac3km4. This is the "Redscript Language Server" that red-cli (Appendix J) and the wiki's IDE setup pages rely on.

Language server for [redscript](https://github.com/jac3km4/redscript) *(Appendix M)*.

### Features

- error and warning diagnostics
- autocompletion for methods and fields
- hover for function definitions and types
- go-to-definition
  - bonus: limited support for redmod (scripted functions)
- workspace symbols
- formatting (beta)
- debugger (requires [redscript-dap](https://github.com/jac3km4/redscript-dap))
- hooks for external tools

### Configuration

The language server will attempt to load a TOML file named `.redscript-ide` from every workspace folder. This file can contain some configuration options:

- `redscript_dir` maps the source directory to a different folder than the workspace folder root
- `hooks` allows you to configure hooks on certain events, an example would be creating a file to signal something to an external tool
  - for instance, you can trigger a reload of RedHotTools when the workspace successfully typechecks:

    ```toml
    [[hooks.successful_check]]
    # you can use {game_dir} to refer to the game directory if it's configured for the extension in your editor (e.g. VSCode),
    # another available variable is {workspace_dir} which refers to the workspace directory that contains the checked file
    create_file = "{game_dir}\\red4ext\\plugins\\RedHotTools\\.hot-scripts"
    ```

*(This is the same `.redscript-ide` file that red-cli's `watch` command uses — see Appendix J, "Advanced configuration".)*

### Usage

**VS Code**

Use the [Redscript IDE extension from the marketplace](https://marketplace.visualstudio.com/items?itemName=jac3km4.redscript-ide-vscode).

**IntelliJ**

Use the (work in progress) [Redscript-IntelliJ Plugin](https://github.com/pawrequest/redscript-intellij).

**Neovim**

Add the snippet below to your `init.lua` and replace `/path/to/redscript-ide` with the path to a redscript-ide executable downloaded from [here](https://github.com/jac3km4/redscript-ide/releases/latest) and `/path/to/cyberpunk2077` with the path to the root of your Cyberpunk 2077 installation directory:

```lua
local configs = require 'lspconfig.configs'
local util = require 'lspconfig.util'
local lsp = require 'lspconfig'

-- define the redscript filetype
vim.cmd [[
    augroup RedscriptFile
        autocmd!
        autocmd BufNewFile,BufRead *.reds set filetype=reds | set syntax=swift
    augroup END
]]

-- configure the redscript language server
configs.redscript_ide = {
    default_config = {
        cmd = { '/path/to/redscript-ide' },
        filetypes = 'reds',
        init_options = {
            game_dir = '/path/to/cyberpunk2077',
        },
        root_dir = function(fname)
            return util.root_pattern('.git')(fname) or util.path.dirname(fname)
        end,
        single_file_support = true
    }
}

-- invoke the lsp-config setup
lsp.redscript_ide.setup {}
```

**Helix**

Add the snippet below to your [`languages.toml`](https://docs.helix-editor.com/languages.html) and replace the paths, similarly to the Neovim setup:

```toml
[language-server.redscript-ide]
command = "/path/to/redscript-ide"
config = { game_dir = "/path/to/cyberpunk2077" }

[[language]]
name = "redscript"
scope = "source.reds"
file-types = ["reds"]
# you have to have a .redscript file for workspace to be detected (it can be empty)
roots = [".redscript"]
auto-format = true
comment-tokens = "//"
block-comment-tokens = { start = "/*", end = "*/" }
indent = { tab-width = 2, unit = "  " }
language-servers = ["redscript-ide"]

[language.auto-pairs]
'(' = ')'
'{' = '}'
'[' = ']'
'"' = '"'

[[grammar]]
name = "redscript"
source = { git = "https://github.com/jac3km4/tree-sitter-redscript", rev = "master" }
```

To get the syntax highlighting to work, you also need to rebuild the grammars and populate the queries folder:

```powershell
# build the grammars
helix --grammar fetch
helix --grammar build

# populate the queries
# on Linux run:
# git clone -b queries --single-branch https://github.com/jac3km4/tree-sitter-redscript "$HOME/.config/helix/runtime/queries/redscript"
# on Windows run:
# git clone -b queries --single-branch https://github.com/jac3km4/tree-sitter-redscript "$env:USERPROFILE\AppData\Roaming\helix\runtime\queries\redscript"
```

## Appendix O — redscript-dap: the debugger backend

> **Source:** https://github.com/jac3km4/redscript-dap (repo `README.md`, branch `master`)
> Repo status as of 2026-09-01: Rust · 13 stars · MIT. This is the DLL required for redscript-ide's debugger feature (Appendix N).

Debug adapter server implementation for Cyberpunk 2077 scripts.

### Requirements

- [redscript](https://github.com/jac3km4/redscript) 0.5.25 or newer *(Appendix M)*
- [red4ext](https://github.com/WopsS/RED4ext) 1.25.0 or newer
- [redscript IDE VSCode extension](https://marketplace.visualstudio.com/items?itemName=jac3km4.redscript-ide-vscode) 0.2.6 or newer *(Appendix N)*
- optionally RedMod DLC in Steam/GoG if you intend to debug built-in game scripts

### Usage

1. download the [latest DLL](https://github.com/jac3km4/redscript-dap/releases/latest)
2. place it in `{Cyberpunk Install Dir}/red4ext/plugins/redscript_dap.dll`
3. start the game
4. open a redscript workspace in VSCode, open the command pallette in VSCode (Ctrl+Shift+P) and execute `Redscript: Attach to Cyberpunk 2077`
5. congratulations, you can now interact with the debugger — make sure to read the known issues below

### Known issues

- the debugger currently only stops at function calls; breakpoints set at lines that do not contain any function calls will do nothing, which may result in surprising jumps sometimes
  - intrinsics like `Equals`, `ArrayPush` and so on are not function calls and will not stop the debugger
- stepping might appear to be stuck on a line sometimes, but it's not — it's usually due to the fact that the line you're at contains a lot of function calls which might be non-obvious like casts and calls to operators; the debugger will sequentially step over them
- you cannot manually pause or access threads, use breakpoints instead
- the game currently doesn't give up focus on breakpoints; recommended: run the game in windowed mode next to VSCode or on separate screens
- using 'Step Out' while in a function invoked directly from CET will cause the debugger to hang up and requires a restart

### Adjacent repos by the same author (scanned 2026-09-01, not essential — noted for completeness)

| Repo | What it is |
|---|---|
| [redscript-ide-vscode](https://github.com/jac3km4/redscript-ide-vscode) | The VS Code extension wrapper for the language server (marketplace link already in Appendix N) |
| [redscript-zed](https://github.com/jac3km4/redscript-zed) | redscript extension for the Zed editor |
| [tree-sitter-redscript](https://github.com/jac3km4/tree-sitter-redscript) | Syntax grammar (used by Helix; already referenced in Appendix N) |
| [redscript-action](https://github.com/jac3km4/redscript-action) | GitHub Action for REDscript linting in CI |
| [redscript-collections](https://github.com/jac3km4/redscript-collections) | A redscript library (collections) |
| [cybercmd](https://github.com/jac3km4/cybercmd) | RED4ext plugin for custom console commands |
| [red4ext-rs](https://github.com/jac3km4/red4ext-rs) (+ [bindings](https://github.com/jac3km4/red4ext-rs-bindings), [dumper](https://github.com/jac3km4/red4ext-rs-dumper)) | Rust bindings for writing RED4ext plugins — only relevant if you write C++/Rust plugins, not REDscript |
| [zoltan](https://github.com/jac3km4/zoltan), [pdb-sdk](https://github.com/jac3km4/pdb-sdk), [ghidra-build](https://github.com/jac3km4/ghidra-build) | Reverse-engineering tooling |

Everything else on the profile is unrelated (Wakfu, ComfyUI, forks, archived experiments).

## Appendix P — Data Types (native-types)

> **Source:** https://wiki.redmodding.org/redscript/language/native-types — "Built-in types available in the game runtime."
> Essential for rule §8.1 (never invent types): these are the real primitive/literal types of REDscript.

### Logical Types

| Keyword | Type | Values |
|---|---|---|
| `Bool` | Boolean logic type | `true` `false` |

### Integer Types

| Keyword | Type | Range | Example |
|---|---|---|---|
| `Int8` | 8-bit signed integer | `-128` to `127` | `let a: Int8 = 161;` |
| `Uint8` | 8-bit unsigned integer | `0` to `255` | `let a: Uint8 = 161u;` |
| `Int16` | 16-bit signed integer | `-32,768` to `32,767` | `let a: Int16 = 161;` |
| `Uint16` | 16-bit unsigned integer | `0` to `65,535` | `let a: Uint16 = 161u;` |
| `Int32` | 32-bit signed integer | `−2,147,483,648` to `2,147,483,647` | `let a: Int32 = 161;` |
| `Uint32` | 32-bit unsigned integer | `0` to `4,294,967,295` | `let a: Uint32 = 161u;` |
| `Int64` | 64-bit signed integer | `−9,223,372,036,854,775,808` to `9,223,372,036,854,775,807` | `let a: Int64 = 161l;` |
| `Uint64` | 64-bit unsigned integer | `0` to `18,446,744,073,709,551,615` | `let a: Uint64 = 161ul;` |

You can declare inline numbers using `Cast<T>(value)`, useful for `Int8`/`Uint8` and `Int16`/`Uint16`:

```swift
// Fake function to use:
public static func UseNumber(a: Int8, ua: Uint8, b: Int16, ub: Uint16) -> Void;

// Use explicit cast
UseNumber(Cast<Int8>(127),
          Cast<Uint8>(255u),
          Cast<Int16>(32767),
          Cast<Uint16>(65535u));
```

### Floating-Point Types

| Keyword | Type | Range | Example |
|---|---|---|---|
| `Float` | 32-bit single-precision | 6–9 significant decimal digits | `let a: Float = 3.141592;` |
| `Double` | 64-bit double-precision | 15–17 significant decimal digits | `let a: Double = 3.141592653589793d;` |

### Literal Types

| Keyword | Type | Prefix | Example |
|---|---|---|---|
| `String` | Mutable character string | — | `"Hello world"` |
| `CName` | Non-mutable string constant | `n` | `n"VehicleComponent"` |
| `ResRef` | Resource reference path | `r` | `r"base\\anim_cooked.cookedanims"` |
| `TweakDBID` | TweakDB Record ID | `t` | `t"Items.RequiredItemStats"` |

- `String` values are stored internally as a null-terminated character array; the bytecode doesn't support accessing individual characters as an array.
- `CName` values are stored in-engine as a 64-bit hash key (FNV-1a) to an interned string pool. Class, function and field names live in the CName pool, so any method needing a dynamic reference to a scripted component uses a `CName`.
- `ResRef` is similar to `CName` but refers to archive resource files (separate optimized string pool); unlike `CName`, it has no defined operators.
- `TweakDBID` is the primary key for all `*_Record` types stored in TweakDB, the engine's internal database.

### Other Types

| Keyword | Type |
|---|---|
| `Variant` | A dynamic type that can store any other type |
| `array<>` | A dynamic list of values of the given type, e.g. `array<Float>` |

### Operators

The RED4 scripting runtime implements most operators as native functions; only `==` and `!=` are implemented in bytecode. The redscript compiler provides operator symbols as shorthand. ✓ = supported, − = not.

| Operator | Symbol | Logical | Integer | Float | String | CName | TweakDBID |
|---|---|---|---|---|---|---|---|
| Negate | `-` | − | ✓ | ✓ | − | − | − |
| Logical Not | `!` | ✓ | − | − | − | − | ✓¹ |
| Bitwise Not | `~` | − | ✓ | − | − | − | − |
| Multiplication | `*` | − | ✓ | ✓ | ✓² | − | − |
| Division | `/` | − | ✓ | ✓ | − | − | − |
| Modulo | `%` | − | ✓ | ✓ | − | − | − |
| Addition | `+` | − | ✓ | ✓ | ✓³ | ✓⁴ | ✓⁴ |
| Subtraction | `-` | − | ✓ | ✓ | − | − | − |
| Less Than | `<` | − | ✓ | ✓ | − | − | − |
| Less Than or Equal | `<=` | − | ✓ | ✓ | − | − | − |
| Greater Than | `>` | − | ✓ | ✓ | − | − | − |
| Greater Than or Equal | `>=` | − | ✓ | ✓ | − | − | − |
| Equals | `==` | ✓ | ✓ | ✓ | ✓ | ✓⁵ | ✓ |
| Not Equals | `!=` | ✓ | ✓ | ✓ | ✓ | ✓⁵ | ✓ |
| Logical And | `&&` | ✓ | − | − | − | − | − |
| Logical Or | `||` | ✓ | − | − | − | − | − |
| Bitwise And | `&` | − | ✓ | − | − | − | − |
| Bitwise Or | `|` | − | ✓ | − | − | − | − |
| Bitwise Xor | `^` | − | ✓ | − | − | − | − |
| Assign | `=` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Assign Add | `+=` | − | ✓ | ✓ | ✓ | − | ✓ |
| Assign Subtract | `-=` | − | ✓ | ✓ | − | − | − |
| Assign Multiply | `*=` | − | ✓ | ✓ | − | − | − |
| Assign Divide | `/=` | − | ✓ | ✓ | − | − | − |
| Assign Bitwise And | `&=` | − | ✓ | − | − | − | − |
| Assign Bitwise Or | `|=` | − | ✓ | − | − | − | − |

**Notes**

1. The Logical Not `!` operator for `TweakDBID` is overridden to return `!TDBID.IsValid(a)`
2. Strings can be multiplied by an `Int32` to repeat the string: `public static func OperatorMultiply(a: String, count: Int32) -> String`
3. `String` addition is concatenation; native functions allow most types to be concatenated with `String`
4. `CName` and `TweakDBID` addition is concatenation (presumably involving an internal lookup to a known value)
5. The redscript compiler doesn't currently support `==`/`!=` symbols for `CName` — use the `Equals(a,b)` and `NotEquals(a,b)` intrinsic functions for now

## Appendix Q — Modules

> **Source:** https://wiki.redmodding.org/redscript/language/modules

You can organize your REDscript code into modules, which are separate files that start with a line like this:

```haskell
module MyMod.Utils
```

A module name is a series of identifiers separated by dots. Each module has its own namespace and its items are not visible outside the module unless you declare them as public and import them in another file. This helps you structure your code and avoids name conflicts with existing game scripts, so you can use any name without overriding in-game definitions.

If you do not include a module header at the beginning of your file, your code will be in the global scope and implicitly visible everywhere.

Example module:

```swift
module Math.Constants

public func Pi() -> Float = 3.14159
public func E() -> Float = 2.71828
```

> 💡 Types and functions placed in modules are only accessible by **fully qualified names** at runtime (full module path + name, e.g. `Math.Constants.Pi`). This matters when you try to interact with them from CET or red4ext, or refer to them with a `CName` (accepted by methods like `ScriptableSystemsContainer.Get`). Also: never define existing in-game natives like `LogChannel` inside a module — that will always lead to a name mismatch.

Using it in another file:

```swift
// In another file
import Math.Constants.Pi

class Circle {
  let circumference: Float;

  public final func Radius() -> Float {
    return this.circumference / (2.0 * Pi());
  }
}
```

Import variants:

- `import Math.Constants.*` — imports all public symbols
- `import Math.Constants.{Pi, E}` — imports only the symbols you specify

*(Modules also enable cross-mod compatibility checks via `@if(ModuleExists("..."))` — see the Virtual Atelier note in Appendix D.)*

## Appendix R — Logging

> **Source:** https://wiki.redmodding.org/redscript/references-and-examples/logging

### Logging and tracing functions

> ⚠️ With Cyberpunk >= 2.01, you need to paste the snippet below into e.g. `r6\scripts\Logs.reds` if you want to avoid `UNRESOLVED_FN` errors at compile time. This gives access to these functions to all scripts (including yours) — but **do not package this file with your mod**, as that would conflict with other scripts.

```swift
native func Log(const text: script_ref<String>) -> Void
native func LogWarning(const text: script_ref<String>) -> Void
native func LogError(const text: script_ref<String>) -> Void

// output goes to CET window
native func LogChannel(channel: CName, const text: script_ref<String>)
native func LogChannelWarning(channel: CName, const text: script_ref<String>) -> Void
native func LogChannelError(channel: CName, const text: script_ref<String>) -> Void

native func FTLog(const value: script_ref<String>) -> Void
native func FTLogWarning(const value: script_ref<String>) -> Void
native func FTLogError(const value: script_ref<String>) -> Void

native func Trace() -> Void
native func TraceToString() -> String
```

### Example usage

```swift
@wrapMethod(EquipmentSystemPlayerData)
func OnRestored() -> Void {
    wrappedMethod(); // call the original function
    LogChannel(n"DEBUG", "Player Initialized"); // create a log output
}
```

### Where does it go?

Output appears in the CET console, or in `scripting.log` inside the CET folder.

### Improve logging

Use `FTLog` to prefix logs with your mod's name for easy filtering:

```swift
module MyMod.Logger

public static func MyLog(value: script_ref<String>) -> Void {
  FTLog(s"[MyMod] \(value)");
}

public static func MyLogWarn(value: script_ref<String>) -> Void {
  FTLogWarning(s"[MyMod] \(value)");
}

public static func MyLogError(value: script_ref<String>) -> Void {
  FTLogError(s"[MyMod] \(value)");
}
```

Usage:

```swift
import Codeware.*
import MyMod.Logger.*

class CrazyService extends ScriptableService {
  private cb func OnLoad() {
    MyLog("Psycho stuff!");
    MyLogWarn("Psycho stuff!");
    MyLogError("Psycho stuff!");
  }
}

// It will log something like:
// ... [MyMod] Psycho stuff!
// ... [MyMod] Psycho stuff!      // Colored in Game Log
// ... [MyMod] Psycho stuff!      // Colored in Game Log
```

With [Codeware](https://github.com/psiberx/cp2077-codeware/wiki) you can go further via `GetStackTrace`, deducing class and function names automatically:

```swift
module MyMod.Logger

public static func MyLog(value: script_ref<String>) -> Void {
  let entries = GetStackTrace(1, true);
  let entry = entries[0];
  let trace = "";

  if IsDefined(entry.object) {
    trace = s"[\(entry.class)][\(entry.function)]";
  } else {
    trace = s"[\(entry.function)]";
  }
  FTLog(s"[MyMod] \(trace) \(value)");
}

// Same with MyLogWarn / MyLogError and FTLogWarning / FTLogError.
// Logs: ... [MyMod] [CrazyService][OnLoad] Psycho stuff!
```

> 💡 Alternative: use [redscript-dap](https://github.com/jac3km4/redscript-dap) *(Appendix O)*, a debugger which integrates with VS Code.
f the code using pre-defined themes. You can find them in the toolbar, with IDE-like themes.

redmod_docs.md 9/7/2022
1 / 11
REDmod
REDmod is a set of command line tools for modding Cyberpunk 2077 that allow you to compile scripts and
tweak source files, stage mods for use in-game and also to extract files from the game, export certain assets
from it into modifiable formats and import them back into the form used by the game.
The main hub of the REDmod is redmod.exe, which executes different operations depending on the
arguments provided. The easiest way to use REDmod is through the Windows command prompt or batch
files.
Installation
To start creating mods or using mods for Cyberpunk 2077 you must first install REDmod.
REDmod is shipped as free DLC with the game. You need to add it inside the platform store (GOG, Steam,
Epic).
When REDmod is installed correctly you will find a new folder tools/redmod inside your game root directory,
with subfolders: bin, scripts, tweaks. redmod_docs.md 9/7/2022
2 / 11
Usage
REDmod is a tool to stage installed mods to work with a modded game.
There are also various commands for modders to work with the game's assets.
Using Mods
The game loads mods from this path: <Cyberpunk 2077>/mods/<name>.
EXAMPLE: A simple archive mod C:\Gog\Cyberpunk 2077\mods\modA\archives\mod_a.archive.
You need to deploy your installed mods before playing a modded game.
You can handle deployment and load order with
the REDlauncher that comes with the game
Vortex Mod Manager from NexusMods
or use the REDmod WolvenKit integration and manage your mods easily from within the WolvenKit
Mod Manager.
You need to start a modded game in order to load the deployed mods in game.
Legacy archive mods in <Cyberpunk 2077>/archive/pc/mod are still supported but their load order
cannot be managed with REDmod. redmod_docs.md 9/7/2022
3 / 11
Deploying Mods and Starting the Game
REDmod can stage installed mods to work when the game starts with the modded flag:
scripts in <Cyberpunk 2077>/mods/<name>/scripts are compiled into a modded script blob
tweak files in <Cyberpunk 2077>/mods/<name>/tweaks are compiled into a modded tweakDB blob
sound files in <Cyberpunk 2077>/mods/<name>/customSounds are staged to load
In order to utilize deployed mods with REDmod, you need to run the game in a specific modded mode. You
can do this by launching the game through WolvenKit or manually by specifying a command parameter.
Deploying Mods - REDlauncher
GOG REDprelauncher
Open the Cyberpunk 2077/REDprelauncher.exe
Click the Settings button and Enable mods
Click Play
A window will open showing progress on mod deployment.
GOG Galaxy
Open GOG - Cyberpunk 2077
Click Manage Installation -> Configure ...
Open the Features Tab
Select File 2 REDprelauncher.exe as default executable
Select Enable mods
Click OK
Play the game redmod_docs.md 9/7/2022
4 / 11
A window will open showing progress on mod deployment.
Steam and Epic
Navigate to Cyberpunk 2077
Click Play
Click the Settings button and Enable mods
Click Play
A window will open showing progress on mod deployment.
Conflicts and Load Order
Conflicts are handled on a per-file basis, but can be handled by specifying a specific load order.
Example: modA contains a script file C:\Gog\Cyberpunk
2077\mods\modA\scripts\cyberpunk\player\player.script. modB contains a script file with the same
name C:\Gog\Cyberpunk 2077\mods\modB\scripts\cyberpunk\player\player.script. redmod_docs.md 9/7/2022
5 / 11
This will discard all changes modB made, since by default, REDmod and the game loads mods alphabetically
(modA overrides changes in modB).
However, you can specify a load order with REDmod, which the game will respect.
Advanced Topics
Deploying Mods - Manually
The REDmod deploy command stages installed mods to work when the game starts with the modded flag.
Deploying Mods - WolvenKit Integration
Open the WolvenKit Mod Manager.
Click the Deploy Mods button in the toolbar.
You will see all installed mods in your game. Enable the mods you would like to play with.
Handling Conflicts - Manually
You can specify a specific load order with the -mod parameter:
redmod deploy -root="C:\Gog\Cyberpunk 2077" -mod=modB,modA,modC 
This will override changes to \cyberpunk\player\player.script that modA makes in favor of modB. It
will also tell the game to load modB before modA and modC.
Handling Conflicts - WolvenKit integration
Open the WolvenKit Mod Manager.
Adjust the load order by dragging and dropping rows.
Click the Deploy Mods button.
You can adjust the load order by dragging and dropping the installed mods inside the mod manager.
When you click the Deploy Mods button, the current load order will be forwarded to redmod.exe and mods
will be deployed and loaded in this order.
Starting a Modded Game - Manually
To start a modded game that loads mods deployed by REDmod use the -modded flag on
Cyberpunk2077.exe
Example:
Cyberpunk2077.exe -modded 
INFO The executable is located at <Cyberpunk 2077>\bin\x64\Cyberpunk2077.exe redmod_docs.md 9/7/2022
6 / 11
Modding Guide
Animation Modding
Animation Modding - WolvenKit Integration
The REDmod animation import tool can be used as a Plugin in WolvenKit.
Add the .re animation file you wish to import to your /Raw folder in your mod project
Add the .anims animation set file from the game with the Asset Browser
Click View > Import/Export tool
In the Import/Export tool, navigate to Import: a list of all .re animation file in your /Raw folder will
appear
Double click the entry to change the import options:
Select the .anims animation set file to import from the dropdown
Select the animation name you wish to override from the dropdown
Click process
INFO - It is best to name .re animation correctly even if you replace an existing animation, because
the imported animation will always have the filename of the .re file.
Animation Modding - Manually
See also: Import Command
The import command imports an .re animation file into an existing .anims animation set file.
Optional parameters include specifying an existing animation name to rename inside the animset file
(otherwise the filename of the .re animation file is used) or specifying a different output path (default is
overwrite). redmod_docs.md 9/7/2022
7 / 11
INFO - It is best to name .re animation correctly even if you replace an existing animation, because
the imported animation will always have the filename of the .re file.
Script Modding
Place modified .script files inside <Cyberpunk 2077>/mods/<name>/scripts.
The user will have to compile all installed mods into a modded script blob with REDmod before playing the
game.
TweakDB Modding
Place modified .tweak files inside <Cyberpunk 2077>/mods/<name>/tweaks.
The user will have to compile all installed mods into a modded tweak blob with REDmod before playing the
game.
Audio Modding
Audio Modding - WolvenKit Integration
The REDmod animation import tool can be used as a Plugin in WolvenKit.
Add the .wav sound files you wish to import to your /customSounds folder in your mod project
Click View > Sound Modding tool
In the Sound Modding tool, choose which to mod from the list of game sound events
Adjust the parameters
Click Save redmod_docs.md 9/7/2022
8 / 11
Audio Modding - Manually
Place raw .wav audio files inside <Cyberpunk 2077>/mods/<name>/customSounds. Include a info.json file
with your mod (<Cyberpunk 2077>/mods/<name>/customSounds/info.json) where you sepcify how to
use your custom sounds.
Example
{ 
  "name": "newmodtest", 
  "version": "1.0", 
  "customSounds": [ 
    { 
      "name": "amb_bl_eq_medical_electronics_small", 
      "type": "mod_skip" 
    }, 
    { 
      "name": "w_gun_revol_power_overture_fire_suppressor", 
      "type": "mod_skip" 
    }, 
    { 
      "name": "w_gun_npc_dian_reload", 
      "type": "mod_sfx_2d", 
      "file": "are_you_sure_about_that.wav", 
      "gain": 1.0, 
      "pitch": 0.1 
    } 
  ] 
} 
Parameters
name - the game audio event to override
type - the sound type. Options are:
mod_skip: do not play this sound event
mod_sfx_2d
mod_sfx_city
mod_sfx_low_occlusion
mod_sfx_low_radio
mod_sfx_low_room
mod_sfx_low_street
file - the .wav file to use (inside /customSounds)
gain and pitch
Deploy
deploy - Deploys mods to the game by compiling them together redmod_docs.md 9/7/2022
9 / 11
Synopsis
Usage: 
  redmod deploy -root=<path> [options] 
 
Arguments: 
  -root=<path> 
 
Options: 
  -mod=[<name>] 
  -h, --help  
Description
The deploy command stages installed mods to work when the game starts with the modded flag.
archives from <Cyberpunk 2077>/mods/<name> are staged to load
scripts in <Cyberpunk 2077>/mods/<name>/scripts are compiled into a modded script blob
tweak files in <Cyberpunk 2077>/mods/<name>/tweaks are compiled into a modded tweakDB blob
sound files in <Cyberpunk 2077>/mods/<name>/customSounds are staged to load
You can specify a specific load order with the -mod parameter
Arguments
-root=<path>
the game root folder for which the deploy command is run.
INFO - this needs to be <Cyberpunk 2077>
Options
-mod=[<name>]
only stages specified mods in a comma-separated list
-?|-h|--help
Prints out a description of how to use the command.
Examples
redmod deploy -root="C:\Gog\Cyberpunk 2077"
Stages all installed mods under C:\Gog\Cyberpunk 2077\mods for loading
redmod deploy -root="C:\Gog\Cyberpunk 2077" -mod=modA,modB,modC
Stages only the three mods C:\Gog\Cyberpunk 2077\mods\modA, C:\Gog\Cyberpunk
2077\mods\modB and C:\Gog\Cyberpunk 2077\mods\modC for loading redmod_docs.md 9/7/2022
10 / 11
Import
import - Import/reimport animset animation
Synopsis
Usage: 
  redmod import -gameRoot=<depot> -inputPath=<file> -animset=<resource-path>  
[options] 
 
Arguments: 
  -gameRoot=<depot> 
  -inputPath=<file> 
  -animset=<resource-path> 
 
Options: 
  -outputPath=<resource-path> 
  -animationRename=<name> 
  -h, --help  
Description
The import command imports an .re animation file into an existing .anims animation set file.
Optional parameters include specifying an existing animation name to rename inside the animset file
(otherwise the filename of the .re animation file is used) or specifying a different output path (default is
overwrite).
INFO - It is best to name .re animation correctly even if you replace an existing animation, because
the imported animation will always have the filename of the .re file.
Arguments
-gameRoot=<path>
directory-path to the depot for animset and output (e.g. C:\modding\depot)
INFO - this is the base depot from which relative <resource-paths> are loaded
-inputPath=<file>
absolute path to the animation .re file
-animset=<resource-path>
resource .animset file to use
INFO - resource path must start with base\ (e.g.
base\animations\npc\generic_characters\male_average\open_world\generic_male_averag
e__stand__rh_cane_lh_cigar__01.anims) redmod_docs.md 9/7/2022
11 / 11
Options
-outputPath=<resource-path>
resource .anims file name to write, default is to overwrite the input animset (resource path must start
with base\)
-animationRename=<name>
parameter representing the old name of animation to be replaced by the new animation (default is the
filename of the .re animation file)
INFO - the imported animation will always have the filename of the .re file even if you specify the
animationRename parameter.
-?|-h|--help
Prints out a description of how to use the command.
Examples
redmod import -gameRoot="E:\modding\depot" -input="E:\raw
files\animtest1\macarena_long (1).re" -
animset=base\animations\npc\generic_characters\male_average\open_world\generic_male
_average__stand__rh_cane_lh_cigar__01.anims -output=base\out\new_test.anims -
animationRename=stand__rh_cane_lh_cigar__01__smoke__02"
Imports the animation file E:\raw files\animtest1\macarena_long (1).re into the animset file
E:\modding\depot\base\animations\npc\generic_characters\male_average\open_world\gen
eric_male_average__stand__rh_cane_lh_cigar__01.anims and replaces the animation with the
name stand__rh_cane_lh_cigar__01__smoke__02 with the name macarena_long (1). The result is saved
to to E:\modding\depot\base\out\new_test.anims.


