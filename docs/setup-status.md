# Current setup status - 2026-11-05

## Exam practice - 2026-12-11

The homepage card is titled “Practica para tu examen” and links to
`/exampreparation/`. Families can search Inglés, Ciencias,
and Ciencias Sociales, review and edit one vocabulary list, and open the
compatible games at `/exampreparation/games/`. The feature reuses the workbook
curriculum and the existing game cards. The selection is held during
navigation within exam preparation and resets when the tab is reloaded.
Picture Match and Picture Drop use the illustrated subset of the list when
at least two selected entries have distinct spellings and illustrations.
On short desktop screens, the homepage world illustrations leave space for
the exam card description.

## Label the Picture and game menus

Social Science Section 1 offers a mountain, compass and landscape round in Label
the Picture. The menu uses the order in SectionList GameTypes, and Picture Match
requires an explicit assignment. Correct labels earn one star each run.

## Social Science Unit 1 vocabulary images - 2026-12-06

Earth’s Amazing Places has 41 new picture cards linked in SectionList. The
existing vocabulary games read the images from the generated curriculum. The unit
page links to the source and license for each card.

## Picture Drop

Picture Drop is available on vocabulary pages with illustrated entries across
all three worlds. SectionList registers the game and assigns it per section or
subsection. The generated curriculum supplies the images and English words.
On narrow screens, each round uses a two-column layout for the draggable tiles
and picture targets.

## English vocabulary audio - 2026-12-05

The local English vocabulary tab now links audio for every single-word entry. This update filled 143 rows and generated 124 Piper Cori recordings. The curriculum export includes the updated paths. Food grouping, sports activities, and grammar phrases accept singular forms from the workbook.

## Science vocabulary audio - 2026-12-05

All 514 single-word rows in the Science vocabulary tab now link to recordings. This batch updated 320 rows, reused existing audio in 27 of them, and added 229 Piper Cori recordings. The curriculum export includes the new paths.

## Social Science vocabulary audio - 2026-12-05

The local Social Science vocabulary tab now links audio for every single-word entry. This update filled 302 rows, reused existing recordings for 70 rows, and added 217 Piper Cori recordings. The curriculum export includes the updated paths.

## Picture Match pronunciation timing - 2026-12-05

After a correct answer, Picture Match enables Continuar when the word recording finishes. Rounds without playable audio can still advance.

## Homepage and Social Science World

The local homepage links to the four requested destinations and the published
Adventure Map. The body-parts mission opens from Science World Section 1. The
Social Science World homepage tile depicts a neighborhood on a globe. Its
catalog displays six illustrated workbook sections in two rows of three on
desktop. Each card opens a vocabulary game page offering Picture Match, Picture
Drop, Mystery Word, See It, Hear It, Spell It, Letter Scramble, and Word Hunt. The section
assignments and vocabulary come from SectionList.xlsx.

## English vocabulary illustrations - 2026-11-28

Ten English vocabulary illustrations and 23 workbook image links are in the
repository. The importer supports the separate English and Science vocabulary tabs.


## Framework dependency maintenance - 2026-11-24

Next.js and `eslint-config-next` are pinned to 16.4.6. A production build in the
original checkout generated all 69 static pages at normal concurrency. The clean
dependency-only worktree encountered Windows `EPERM` errors while creating
Next.js segment directories, including with single-worker settings. The CI
production build and browser tests both passed on the pull request. Twenty-four
targeted Chromium cases in the original checkout also reported success for the
homepage, cave layout and companion switching. A single homepage case in the
clean worktree passed before Playwright timed out after 90 seconds while tearing
down its plugin setup. Screenshots of the mobile homepage, cave and companion
selector were reviewed. The TypeScript ESLint update below resolved the remaining
`minimatch` finding; `npm audit` reports zero vulnerabilities.

## TypeScript ESLint dependency maintenance - 2026-11-24

The non-forced `npm audit fix` updated the TypeScript ESLint dependency tree to
8.74.0 and `minimatch` to 11.0.9 within the existing version ranges. `npm audit`
reports zero vulnerabilities. Lint, typecheck, documentation validation, all 53
unit tests pass in the clean dependency-only worktree. The production build and
browser tests also passed in CI.

## Dependency maintenance - 2026-11-24

ESLint is pinned to 10.15.0 and `npm run lint` passed after that update. The
initial audit reported 8 moderate vulnerabilities, including `minimatch` through
TypeScript ESLint and Next.js 16.4.4 advisories. The framework and TypeScript
ESLint updates above resolved those findings. Game behavior and runtime
dependencies are unchanged.

The pronunciation library includes 473 British English MP3s under
`public/audio/en-gb/`. All 507 workbook rows with an English term have an
`AudioPath`. Repeated terms share clips. Picture Match plays the word on a
correct answer, and Mystery Word plays it when the correct letter is selected.
The shared games show their running "Stars" count between the game list and the
active game panel. Correct answers play the associated vocabulary recording.
Spelling also offers "Listen," and Build a Phrase plays the full phrase.
The separate body-parts mission pronounces a word on correct placement.

The local Social Science workbook update fills both media columns for all 561
vocabulary entries. It reuses 65 illustration paths and 73 pronunciation paths
across those rows. The curriculum importer accepts the missing-media markers.

The subsequent Social Science image review resolved 117 marked rows. It added
54 OpenClipart files and linked the existing bridge illustration. Fifty-seven
rows now have image paths and 60 are marked `No image found` pending artwork.
Common English vocabulary entries use lowercase; proper names retain capitals.
Singular noun entries reuse matching singular artwork and pronunciation when
available, while repeated vocabulary rows remain in their original sections.

The local Science workbook update resolves all 118 `Find Image` rows.
It links 109 rows to illustrations, marks nine `No image found`, and updates
24 matching rows across sections. The asset register records the sources
and reuse terms for 80 new lossless WebP illustrations.

The homepage links to `/worksheets` from the printable activities card.
Parents can browse worksheet files by subject, grade, book, section and topic.
The first mapped PDF is under Science, Primary 2, Book 2, Healthy Habits,
Healthcare and illnesses. The build imports the workbook before the static export.
Section and topic pages show an "Imprimir fichas" action when matching PDFs exist.
One PDF opens in a new tab. Multiple PDFs open the Worksheets page with the
section and, when applicable, the topic already selected.
English World and Science World show the workbook's section numbers in circular
badges on their cards. Subsection games are read from the first sheet.


This file describes the state of `main`. Update it in every pull request that
changes visible behavior, deployment, checks or repository settings. Last full
verification: `main` at `f7a616a` on 2026-11-05 passed `npm run check:docs`,
`npm run lint`, `npm run typecheck`, `npm test` (42 tests), `npm run build` and
`npm run test:e2e` (8 tests).

## Compact homepage - 2026-11-17

On phones, the four main activity cards are taller. The three quick links
below use a compact layout with visible illustrations. The Chispitas brand
aligns with the left edge of the stacked mobile header.

The homepage keeps the standard navigation and positions the valley
artwork behind the compact welcome panel. The star balance is in the welcome
panel. The grade picker appears on entry and gives way to the four world
cards and secondary activities after the available grade is selected. On
short, narrow screens the welcome subtitle and star balance share a row.

## Adventure Map progression

The home screen's Adventure Map tile opens `/adventuremap`. The map shows one
illustrated section of ten checkpoints at a time and advances automatically
from levels 1–10 to 11–20 at 1,000 lifetime stars, then continues through
levels 61–70. The sidebar shows the stars remaining until the next level. At
7,000 lifetime stars it shows the adventure as completed.
Each section uses the original GitHub forest map as its landscape. The
numbered view opens directly, with the checkpoint numbers rendered live.
The numbered steps advance left to right over the illustration on raised
stone platforms. Lilac marks locked steps, and gold rims mark completed and
next steps. The row scrolls horizontally on narrow screens.
Each step fills its three stars at 33, 66, and 100 stars earned toward that
level. The friend moves to the next step when the third star fills.
The section labels sit in a compact shaded band above the artwork.

## Development model

The owner maintains the repository solo and works sequentially, one task at a
time, with several AI assistants contributing through feature branches and pull
requests. There are no separate developer accounts, clones, task ownership splits
or independent-review requirements. See `AGENTS.md` and `docs/decisions.md` for
the current project rules.

## Repository and deployment

The public repository is `AE22589/educational-gaming-platform`. GitHub Pages
publishes from `main` at
https://ae22589.github.io/educational-gaming-platform/.

Pull requests run repository validation, lint, typecheck, unit tests, the
production build and Playwright browser checks. A push to `main` validates the
repository, reuses or rebuilds and browser-tests the static export, then
publishes that artifact.

Repository settings, verified through the GitHub API on 2026-11-05:

- **Who can push:** only the owner (`AE22589`, admin) and the collaborator
  `Feduta` (write). Claude and Codex work through the owner's account. Pushes
  need no review and no pull request.
- **`main` protection (light):** force pushes and deleting `main` are blocked.
  Nothing else is required: no pull request, no review, no required checks, and
  administrators are not enforced.
- **Branches:** branches are deleted automatically after a merge. The 28 stale
  merged branches were deleted on 2026-11-05.
- **Still open:** secret scanning is disabled, the repository has no licence file,
  and auto-merge is disabled. Dependabot updates were handled on 2026-11-05: ESLint 10
  and five GitHub Actions updates are merged and deployed, TypeScript 7 and
  `@types/node` 26 were closed, and major updates of `@types/node` are ignored.

The workflow `side-branch-draft-pr.yml` opens a draft pull request for work pushed to
a side branch. The repository setting "Allow GitHub Actions to create and
approve pull requests" is on (verified 2026-11-05); a test branch produced a draft pull
request after two minutes.

Direct pushes to `main` are checked after the push, not before: every push to
`main` runs the repository check (document links, asset rules, script tests), the
application check (build and browser tests) and the quality check (lint, typecheck,
unit tests). A failure in any of them stops the deployment, but the change is
already on `main`. The documentation impact check also runs on every push, but
only as a warning (it never stops the deployment). An opt-out line
`Docs-Impact: none - <reason>` in a commit message silences it. Planned
improvements are listed in `docs/backlog.md`.

## Product status (what `main` serves)

- Home page with the CHISPITAS brand, star balance and a card linking to the
  body-parts mission. The hero says "You See" and "I did it!". Navigation labels
  and tile titles are English-first with Spanish subtitles. The top navigation
  shows "About Chispitas", "Contact Us" and "Log in/Register" on the home page;
  other pages prepend a "Home" link. "My Profile" and
  the "Science" preview are no longer in the top navigation. "Contact Us"
  opens `/contact` and "About Chispitas" opens `/about`, friendly "�Muy pronto!"
  placeholder pages. "Log in/Register" opens `/login-register`, a UI-only sign-in
  and registration screen with English and Spanish labels; there is no authentication
  or account creation service.
  The learning and shop pages are reached through the home page tiles
  and cards, not through the navigation.
- `/scienceworld/body/`: the silent body-parts matching mission `body-parts-01` is playable
  (nine words, two rounds, adventure path with the dragon, stars per solved item,
  round event and completion bonus). `/learn/` links to the mission. `/learn/animals-01/` is a placeholder page.
- `/shop`: apples and water are purchasable for one star; cave bed and glow plant
  are upcoming. Profiles start with 100 stars.
- `/avatar`: companion cave with day/night backgrounds, sleeping dragon, apple
  and water inventory, and dragging items to the dragon (eating and drinking
  animations).
- Local profile: versioned snapshot storage with backup, Web Locks writer
  ownership, JSON import/export and confirmed reset.

Not available: the animal curriculum, approved animal images and audio, the
picture-selection game, avatar clothing and rendering, other subjects, accounts
and any backend. Media-rights review, visual review and child-pilot approval are
pending. See `docs/mvp.md` for the recommended scope, which is not a binding
product boundary, and `docs/assets.md` for artwork status.

## Assets

All images in `public/` are WebP (animations are lossless animated WebP) and are
registered in `docs/assets.md`; `npm run check:docs` and CI enforce this. The cave
preloads the apple and water animations. Artwork is owner-approved in the
development chat; an independent third-party rights assessment is still open before
a child pilot.

## Local checks

Run `npm run check:docs`, `npm run lint`, `npm run typecheck`, `npm test`,
`npm run build` and `npm run test:e2e` as applicable to a change. Use Node
24.21.0 LTS and npm 11.x from `.nvmrc` and `package-lock.json`.

On Windows PowerShell systems where script execution policy blocks `npm.ps1`,
use `.\start-dev.cmd` to launch the local preview without changing the
PowerShell execution policy. The launcher finds a free port and gives each
development server its own Next.js output directory. To request a specific
port, run `.\start-dev.cmd --port 3001`.
## Shared Adventure Map preview - 2026-11-09

Superseded by the Adventure Map progression described above.

`/adventuremap` now displays one owner-supplied world map for all subjects.
The owner-supplied Bosque Encantado detail image appears in the same map area
after the green play control is selected. The left panel then provides a return
control and shows placeholder progress of English 2 completed, Science 1
completed, 3 sections completed, and 12 stars. The progress bar uses three
of five sections. The five section names are stored in map preview data.
The return control is hidden on the world overview. No text appears beneath
either map image. Image checkpoints do not navigate or update progress. Star balance is
separate from completed units. Real units, games and scores remain pending.

## English World and home welcome

The home screen displays updated English welcome copy in its existing panel. The
English World tile opens a ten-unit catalog at /englishworld. Each card has a Spanish description and a separate generated WebP illustration.
Sports opens a game menu with eight playable activities that use the unit's 16 English vocabulary terms.
The selected game opens below the menu. Other English World units open their preview routes.
The Sports menu shows the total stars earned on first tries and each completed
game's best score as a proportionally filled star. Each game shows correct
answers and mistakes. Picture Match plays sound feedback and reshuffles after
completion.

## Science World catalog

The homepage Science World tile opens the six-unit catalog at "/scienceworld". The catalog shares the English World card layout and responsive grid. Six owner-provided illustrations are cropped and converted to lossless WebP. My Amazing Body! opens the body-parts mission. The five other cards open unit previews.

## Workbook curriculum - local review, 2026-11-14

Both world catalogs read the generated public curriculum. The current export
contains 16 units across two Primaria 2 books. Six illustrated homepage cards offer grades 1-6 with only Primaria 2 enabled.
After selection, the cards hide and the navigation displays the grade.
Each world opens the book for that subject and grade automatically. The shared unit page uses the workbook
ID. Sports and Seasons use workbook vocabulary and game menus. My Amazing Body!
opens the existing body-parts mission. See [Workbook curriculum](curriculum-import.md)
for source editing, import and preview. No new public artwork is included.
The owner later approved tracking the complete source workbook at `docs/SectionList.xlsx`.

The six primary grade cards use original fantasy artwork registered in
[the asset register](assets.md). Only Primaria 2 is currently available.

The Spanish grade picker appears on a fresh homepage visit. Selecting Primaria 2
hides the picker, reveals the activity cards, and shows the grade tag across
navigation and reloads in the same browser session.

Science World shows two rows of three cards on desktop with the existing card
width. Both world catalogs include a pill-shaped link back to the homepage.

Section pages without subsections center the main artwork and show the activity
menu or an availability message. Section pages link back with "Volver a las
secciones." Compatible games use workbook vocabulary.

Sports and Seasons game icons, picture clues and affected labels use corrected
UTF-8 text. Sports still uses the registered WebP equipment and park art.

Playable section cards open their section and lift on hover. Sections without
a playable activity stay in the catalog with a coming-soon label.

English World section headers match their catalog card colors.

Science World Section 2 opens Healthy Habits, Happy Life! from its catalog
card. The section page returns to the Science World catalog and the legacy
Healthy Habits URL opens the same topic list.

The world catalogs open a separate, image-free topic list for sections with
subsections. Basics has six topics and Healthy Habits has nine, in workbook
order. Numbered cards use soft rainbow colors and show English above the
smaller Spanish translation. Each card opens a dedicated game page with a
breadcrumb back to the topic list. Topic pages show an availability message
when no games are assigned.

The workbook assigns six shared games to each of the nine Healthy Habits
subsections. Food and Drinks also includes Food Group Sort and Find the Food.
The importer exports their order from the subsection's `GameTypes` cell.
Each game page uses its own `vocabulary_list` group. Missing image paths
display the Spanish translation as a clue. One incomplete vocabulary row
without an English term is skipped. Game formats retain practice feedback
without profile rewards.

Practice pictures fit inside their frames, including tall artwork such as
milk in Mystery Word. Captions and answer text stay outside the picture frame.

The public curriculum now assigns seven existing pictures plus 46 lossless OpenMoji icons to vocabulary image paths. A separate row-by-row mapping in `docs/vocabulary-image-map.md` records the new paths. Twenty-two `Find` rows still lack confident pictures. Picture Match uses only words with WebP paths; other games retain Spanish clues. The complete owner-approved source workbook is now tracked at `docs/SectionList.xlsx`.

## Vocabulary artwork - 2026-11-17

Ten supplied illustrations are cropped to transparent lossless WebP and connected through docs/SectionList.xlsx and the public curriculum export. Existing image-based games display these pictures; missing vocabulary images retain translation clues.

## Vocabulary batch 2 - 2026-11-17

Thirty-nine supplied illustrations are stored as transparent lossless WebP at 41 curriculum-specific paths. The source workbook and generated curriculum include all mappings. Colors and Animals images are ready in curriculum data; their English activities remain upcoming. Existing Healthy Habits games display the new Science artwork.

## Science batch 3 and clue layout - 2026-11-17

Eighty-two listed vocabulary terms have supplied artwork prepared; 83 workbook image cells are updated across relevant Science sections. Three new alternatives preserve current custom Apple, Water and Knee pads references. Every pre-existing public file is retained unchanged. Shared Spanish translation clues now wrap at readable text size and grow vertically, keeping subsequent controls below the text.

### My Little Friend

The homepage friend card opens /myfriend/. Choose one of ten characters, save a name, and edit either later. The profile displays its first-save birthday, three starting care indicators, and links to Star Shop and, for the dragon, the existing cave.

## Workbook artwork and Picture Match

The final Science and English vocabulary update adds 142 supplied lossless WebP
files and reuses three existing illustrations. The workbook records missing
images, and the generated curriculum validates each public image path.

Sections and topics with illustrated vocabulary offer Picture Match. Sports,
Seasons, and the Healthy Habits topics continue to offer their assigned games.
The Body section also retains its body-parts mission.

The Pages deployment uses a separate artifact name for each workflow attempt
and checks that GitHub can read the uploaded artifact before deployment.

Added 13 supplied vocabulary illustrations for Seasons, Animals, and Places
and Activities. The workbook assigns them to their vocabulary entries, and
the shared Picture Match game includes them automatically.

Science Book 2 Section 3, Discover the Animal Kingdom!, uses the shared
subsection list and detail pages for seven bilingual topics. Section 3
vocabulary reuses existing image paths for matching meanings.

The Animal Kingdom unit has 19 additional supplied WebP illustrations
assigned to 21 vocabulary rows across its seven topics.

## Water companion

The water creature is available alongside the dragon. Its underwater cave uses
transparent day, night, sleep, eating and drinking artwork. The profile keeps
companion-specific names and birthdays while preserving shared stars, inventory
and learning progress when companions are switched. The bed remains future shop
content. Review artwork rights before any child pilot.

## Workbook game menus (2026-11-29)

The current `SectionList.xlsx` uses `Books_main_sub_sections.GameTypes` for each section or subsection menu. The generated curriculum was refreshed from the English and Science vocabulary sheets; its game assignments match the workbook rows. Picture Match uses only entries with a valid public image. Games without an implemented activity remain unavailable until built.
## English World game categories

English Units 1–9 offer Build a Phrase, Fill in the Blanks, Choose the Correct
Answer, Fix the Mistake and a unit-specific Grammar Sort in Gramática.
The Sports sorting game is titled Go or Play? Basics (Unit 0) and its topics
offer vocabulary practice.
Fill in the Blanks and Choose the Correct Answer include rounds for every
workbook grammar topic in Units 1–9. The 71 topic IDs have 95 dedicated
questions, with 316 total rounds across the five games.

## Star Shop

The English Star Shop at /starshop uses the shared profile balance and offers permanent items, immediate care purchases, and a room preview. Room products are grouped by furniture type. The original /shop route still serves the cave pantry.

The Food tab includes illustrated hamburger, pizza, pasta, meatballs, taco, and
pancake options. These purchases refill Food immediately through the profile.

The shop also includes matching illustrations across Food, Clothes,
Toys, Cleaning, and Room. In Cleaning, Give a Shower costs five stars and Give a
Bath costs seven stars. Both restore Cleanliness to full.

Clothes offers Tops, Bottoms, Dress-Up, and Accessories. Purchased clothing
appears in My Collection.

The room preview reuses transparent dragon and water creature artwork.
Its arched window looks onto a sunny garden, and the Curtains category offers
three purchasable styles that can be previewed in the window.
The homepage Star Shop chest image opens `/starshop`. The text link still
opens `/shop`.

Star Shop displays the friend portrait and shared Food, Happiness, and
Cleanliness meters beside the catalog on wide screens and above it on phones.
The room preview appears below the decoration category controls and above
the item cards. It draws the friend above the decorations. My Friend details
show the same saved care values and open the companion picker through
“Cambiar de amigo”.

## Star economy and Friend care

The Adventure Map derives its level from the lifetime reward ledger at 100 stars per level. Star Shop spends the separate balance. Correct answers award one star per identifiable question. Friend care drops 15 percentage points per elapsed day and paid care uses catalog boosts.

## Star Shop care pricing

The Star Shop displays prices without boost percentages. Food and cleaning prices reflect how much care fits before the meter reaches 100. Permanent items keep their catalog prices.

## Star Shop catalog expansion

Star Shop lists 16 foods and 16 toys. Clothes includes additional tops, bottoms and dresses in the existing categories.

## Star Shop grooming and clothing collections

Cleaning, Tops, Bottoms, Dress-Up, and Accessories each display 16 product cards. Shower and Bath are available beside the Cleanliness meter.

## Friend navigation and room previews

The picker offers all ten companions. Selecting a friend opens My Little
Friend with Food, Happiness, Cleanliness and Birthday. The Friend details
link to /starshop/ and offer a cave visit for Chispitas and the Water Creature.
Their Star Shop room previews reuse the daytime artwork from their respective
caves. Other companions use the standard room preview.

Star Shop uses transparent character sprites over every room preview. The
picker, profile, and shop sidebar continue to use their portrait artwork.
