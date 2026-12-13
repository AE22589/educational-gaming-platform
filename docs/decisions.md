# Project decisions

## Exam preparation from selected vocabulary

Use the existing worksheet artwork on the homepage card for exam preparation.
Families can search the workbook vocabulary in English or Spanish, combine
entries across subjects, and edit the selection before opening the games page.
Use the selected entries for all prompts and word choices. Offer Picture Match
and Picture Drop when at least two selected entries have distinct spellings and
illustrations. Use those entries for the picture games and show their count
when they cover part of the list. Offer Word Hunt when the selected spellings
fit its grid and can be found independently. Keep the list while navigating
between the two pages. The homepage links to exam practice. Keep the worksheets
browser and PDFs accessible at their existing URLs and omit a worksheets link
from the homepage.

## Workbook game order and Label the Picture

Use the semicolon-separated GameTypes order for each section or subsection.
Only show Picture Match when its name is explicitly assigned. Show an empty
state if the assignment has no images. Keep the English vocabulary and grammar tabs,
with workbook order inside each tab. Display the body mission in its assigned
position with the other games. Label the Picture places several English labels
on one scene and starts in Social Science Section 1 with three rounds.

## Social Science Unit 1 vocabulary illustrations

Use openly licensed photos and original diagrams for the first Social Science
unit. Mark the peak, slope and foot on separate Mount Fuji cards, and use
the same river diagram for the course, sections, mouth and tributaries. Store
the picture paths against the existing workbook words and publish credits from
the unit page.

## Picture Drop across the curriculum

Assign Picture Drop in SectionList to each vocabulary game page with illustrated
entries across English World, Science World, and Social Science World. Use
English word tiles and the existing illustrations and pronunciation recordings.
A round shows up to four pairs with distinct labels and images. Dragging, tapping
and keyboard selection use the same matching rules. Correct matches earn one
star each run, and incorrect matches allow another attempt without a deduction.

## Homepage worlds and Social Science catalog

Show Science World, English World, Social Science World, and My Little Friend
in that order. The Adventure Map support card links to the published map.
Science World Section 1, My Amazing Body!, links to the existing body-parts
mission and keeps its progress identity. Social Science World uses the shared
catalog and the six Book3 sections and Spanish descriptions from the workbook.
The Social Science World tile uses a neighborhood on a globe to represent
the curriculum's places, communities, natural resources and history.
All three books are for Primary 2. Book3 retains its stable
`socialscience-2-b3` ID.

Show Book3 in a three-column illustrated catalog on desktop, with fewer
columns on smaller screens. Use the existing world card styling and transparent
3D icons modeled on the Science World illustrations. Open each section through
its stable unit route and show the shared vocabulary game menu as its only
learning path. Assign Picture Match, Picture Drop, Mystery Word, See It, Hear It,
Spell It, Letter Scramble, and Word Hunt to each Book3 section in
`Books_main_sub_sections.GameTypes`.

## English vocabulary illustrations - 2026-11-28

Keep the ten new English vocabulary illustrations with their section-level assets. Reuse existing pictures when they depict the intended meaning and leave pending workbook rows marked Find.


## Next.js security maintenance - 2026-11-24

Next.js and `eslint-config-next` are pinned together at 16.4.6. Keep the
framework and its paired ESLint configuration aligned by release. The targeted
update removes the Next.js advisories from `npm audit`; the remaining reported
`minimatch` issue was in the separate TypeScript ESLint dependency tree and was
resolved by the tooling update documented below. No game behavior changed.

## TypeScript ESLint security maintenance - 2026-11-24

The non-forced `npm audit fix` update moved the TypeScript ESLint dependency tree
to 8.74.0 and `minimatch` to 11.0.9 within the existing version ranges. The npm
audit then reported zero vulnerabilities. This is a development-tooling and lockfile
update only; no game behavior or runtime dependency changed.

## ESLint security maintenance - 2026-11-24

ESLint is pinned to version 10.15.0 as a targeted tooling update. The initial
audit reported `minimatch` through TypeScript ESLint and advisories in Next.js
16.4.4. The framework and TypeScript ESLint updates documented above resolved
those findings. Game behavior and runtime dependencies are unchanged.

## Water companion - 2026-11-23

The water creature is a second selectable companion with its own name and
birthday. Switching companions retains the existing profile, stars, inventory,
learning progress and the other companion's saved details. Its underwater cave
uses day and night backgrounds and transparent sleep, eating and drinking
animations. Food and water use the existing shared inventory; a bed is reserved
for a later purchase. The other companions remain visible and unavailable.


## Companion selection and profile - 2026-11-23

The existing companion selection leads to a naming step for the available dragon.
Other companions remain visible in color with a coming-soon label. The profile
stores the selected companion and a name and birthday per companion, retaining
all stars, inventory and learning progress. A cave control opens the selector;
a separate control edits the name while preserving its birthday. The original
friend information card and its existing static indicators remain accessible
from the cave, with the original shop link. A legacy non-dragon friend remains
viewable from the selection screen. On first load,
legacy friend data is copied to the profile without deleting the original. A
previously selected dragon opens directly; other legacy selections remain stored
until their companion becomes available. Additional companions require an area
and an availability update before selection. Browser and release verification
remain required.

## Printable worksheets - 2026-11-18

The homepage activity card links to `/worksheets` with the Spanish label
"Descargar fichas." The worksheets page uses the curriculum workbook for
section and topic order. The `Books_main_sub_sections` tab supplies bilingual
names, section numbers, stable subsection IDs, game menus and worksheet paths.
Repeated vocabulary rows share the first available image for their meaning.


## Compact homepage - 2026-11-17

The homepage keeps the standard navigation and positions the valley
artwork behind the compact welcome panel. The star balance is in the welcome
panel. The grade picker appears on entry and gives way to the four world
cards and secondary activities after the available grade is selected.

## Homepage transparency and grade picker layout - 2026-11-22

The homepage header, welcome panel, grade picker panel, navigation tiles, and
grade cards use 50% transparent backgrounds with a subtle backdrop blur so the
valley artwork remains visible while the text stays legible. The grade picker
places Primaria 1-3 in the first row and Primaria 4-6 in the second row. On
desktop, the picker is centered and capped at 560 px; on narrow screens it uses
the available width.

## Scrolling homepage illustration - 2026-11-11

Superseded by "Compact homepage." The taller valley illustration was a
scrolling background with the welcome panel near the bottom of the hero.

## Adventure Map prototype - 2026-11-08

Superseded by "Shared Adventure Map preview - 2026-11-09". The earlier
prototype had separate English and Science trails with selectable stops.

The game reward and unit-based map progression proposal was superseded by
"Star economy and Friend care".

## Homepage hero copy - 2026-11-06

Status: requested by the owner and implemented.

The home-page hero heading is "You See" and its supporting line is "I did it!".

## Top navigation order and conditional Home link - 2026-11-07

Status: requested by the owner and implemented locally; visual and production-build
verification passed. Playwright browser automation could not be completed locally.

The top navigation order is Home, About Chispitas, Contact Us, and Log in/Register.
The Home link appears on non-home pages only and returns to the home screen. It
uses the owner's supplied house illustration, converted to the repository's
lossless WebP format. The old My Profile link and Science preview are removed
from the top navigation. Log in/Register opens `/login-register`. On the home
page, the Home link is hidden.
This supersedes the older top navigation shape described in "Home navigation
adopted from Feduta" and "CHISPITAS home page"; their unrelated decisions remain.

## Login/register screen - 2026-11-07

Status: requested by the owner and implemented locally; visual, build, lint,
typecheck and unit-test verification passed. Playwright browser automation could
not be completed locally.

The `/login-register` screen opens in Sign In mode and switches between Sign In
and Register forms without navigating. Registration collects email, user name,
grade and school, and validates email format. Sign in and account creation remain
UI-only because authentication and accounts are outside the approved product scope.
English labels and actions include Spanish translations beside them for the bilingual
child-facing interface.

## Fast lane for small changes - 2026-11-05

Status: decided by the owner; implemented in AGENTS.md.

A small change went through the full local checks twice, a pull request, the CI run and
the deployment, which took far too long. Small changes (text, colours, spacing, one
image or icon, documentation) now take a fast lane: commit and push directly to
`main`, run only lint and the one affected test, update the documentation. The full
CI still runs after the push and a failing run stops the deployment. Larger changes keep
the full lane with a pull request and all checks. The rule is in AGENTS.md.

## Placeholder pages behind Contact Us and About Chispitas - 2026-11-05

Status: decided by the owner; implemented in the pull request that introduces it.

The owner wanted a placeholder page behind the two new navigation tiles, not only text on
the tile. "Contact Us" opens `/contact` and "About Chispitas" opens `/about`. Each page
shows a friendly Spanish message that something is coming very soon ("�Muy pronto!"),
an illustration (the contact dragon, the star mascot) and a "Volver al inicio" button.
The shared component is `ComingSoon`. The pages do not collect or store anything; no
contact form, accounts or analytics exist. The tiles keep the "�Muy pronto!" subtitle
and the navigation again has no link to the learning page or the shop (home page tiles
and cards still do).

## Friendly coming-soon items in the navigation - 2026-11-05

Status: decided by the owner; implemented in the pull request that introduces it.

"Contact Us" and "About Chispitas" no longer link to the learning page and the shop.
They are non-interactive coming-soon items with the friendly Spanish text "�Muy
pronto!" and a longer tooltip ("�Muy pronto podr�s escribirnos!"). This supersedes the
placeholder links in "Home navigation adopted from Feduta". (Superseded the same day by
"Placeholder pages behind Contact Us and About Chispitas": the tiles link to pages again.) Consequence: the global
navigation has no link to the learning page or the shop; they are reached from the home
page tiles and cards (the brand link leads home from every page). The contact icon was
downscaled to 256 px (885 KB to 64 KB) with the owner's approval.

## Quick start for assistants and draft pull requests for side branches - 2026-11-05

Status: decided by the owner; implemented, the repository setting is on and tested
(a test branch produced a draft pull request).

AGENTS.md now starts with a six-point quick start for assistants (update from main,
push directly to main, run the checks, update the documentation, use lossless WebP,
report). The first message to a Codex session can repeat it. The workflow
`side-branch-draft-pr.yml` opens a draft pull request when work is pushed to any
branch except `main` and Dependabot branches and no pull request exists after two
minutes, so unmerged work cannot go unnoticed again. It needs the repository setting
"Allow GitHub Actions to create and approve pull requests", which the owner switched
on on 2026-11-05.

## Home navigation adopted from Feduta; no work on side branches - 2026-11-05

Status: implemented in the pull request that introduced it; its top navigation
shape was superseded by "Top navigation order and conditional Home link" on 2026-11-07.

A commit by Feduta (`05d7b78` on `codex/my-work`) sat unmerged and undeployed. The owner
decided to take over all of it, with its author kept on the commit. Consequences:

- Navigation labels and tile titles are English-first with a Spanish subtitle, for
  example "My Profile / Mi perfil". This supersedes "UI remains Spanish" for those
  labels; body text and other screens stay Spanish.
- New items: "Contact Us" (opens `/learn` for now), "About Chispitas" (opens `/shop`
  for now) and "Log in/Register". The last one and "Science" are non-interactive
  coming-soon previews. No accounts exist and none are implemented; the rule
  "no accounts" is unchanged. The link targets are placeholders until real pages exist.
- The card heading is "Your next adventure"; its text and link keep pointing to the
  playable body-parts mission. Navigation subtitles use a darker colour; a layout test
  checks ten viewport widths.
- New image `public/homepage/contact-dragon.webp` (converted to lossless WebP, pixel
  comparison identical, registered). It is 1254 px wide but shown at 64 px.

Working rule: do not leave finished work only on a side branch such as `codex/*`. Push to
`main` or open a pull request in the same session, update from `main` before starting, and
check `git branch -r --no-merged origin/main` at the start of each session (AGENTS.md).
A workflow that makes stranded branch work visible is in `docs/backlog.md`.

## Dependabot updates handled - 2026-11-05

Status: implemented and deployed.

The five GitHub Actions updates (configure-pages 6, deploy-pages 5,
upload-pages-artifact 5, upload-artifact 7, download-artifact 8) and ESLint 10 were
merged one at a time, each followed by a successful deployment from `main`.
TypeScript 7 was closed because the quality check failed; Dependabot may propose it
again. `@types/node` 26 was closed because the type definitions must match the
Node 24 runtime pinned in `.nvmrc`; `.github/dependabot.yml` now ignores major
updates of `@types/node`. Weekly Dependabot updates continue for npm and GitHub
Actions.

## Quality and documentation checks also run on push - 2026-11-05

Status: decided by the owner; implemented in the pull request that introduces it.

Because the owner pushes directly to `main` without a pull request, the quality
check (lint, typecheck, unit tests) now runs on every push to `main` and the
deployment waits for it, like the repository and application checks. The
documentation impact check also runs on every push, but only as a warning, because
a squash-merged pull request can lose its opt-out line and must not block a release.
The commit messages of the change may carry the opt-out line. A later step, an
automated self-merging pull-request flow, is recorded in `docs/backlog.md`.

## Repository access and light branch protection - 2026-11-05

Status: decided by the owner; applied through the GitHub API and verified.

The owner and the collaborator `Feduta` may push directly to `main` without a pull
request or review, because there is no time for second-person review. Claude and
Codex push through the owner's account. Only these two accounts have write access;
the public can read the repository but cannot change it. `main` has light
protection: force pushes and deletion are blocked, and nothing else is required
(no pull request, no review, no required checks, no admin enforcement). The setting
"delete branch after merge" is on, and the stale merged branches were deleted.

Consequence: the pull-request-only checks (`quality-check`, the documentation impact
check) do not run for direct pushes. The documentation rule in AGENTS.md therefore
depends on the author. Secret scanning, a licence, and the Dependabot updates are
still open. This supersedes "effective branch protection has not been verified" in
the earlier entries.

## Lossless WebP for all images, and the approval process - 2026-11-05

Status: requested by the owner; implemented in the pull request that introduces it.

All raster images in `public/` are WebP. The three dragon GIFs and four large PNGs
were converted to lossless WebP (GIF playback kept: the apple and water animations
play once, the sleeping animation loops). An exact comparison of the decoded pixels (all
frames of the three animations, and the four stills) found no visible difference;
only the invisible colour under fully transparent pixels of one image differs. The
assets in `public/` went from about 31 MB to about 13 MB, and the cave preloads the two feeding
animations in the background. `scripts/to-lossless-webp.mjs` converts new files and
`scripts/check-assets.mjs` fails CI for GIF/PNG/JPEG files, lossy animated WebP, or
files missing from `docs/assets.md`. Existing static WebP images are lossy and were
left unchanged. The unused draft `enchanted-valley-hero.webp` was deleted.

The owner approves artwork in the development chat before merging, so artwork on
`main` counts as owner-approved. The remaining open item is a single independent
assessment of third-party rights before a child pilot or wider publication; it is
no longer tracked per image.

## Documentation synchronization - 2026-11-05

Status: requested by the owner; implemented in the pull request that introduces it.

Several AI assistants and the owner change this repository, so documentation must
be updated in the same pull request as the change. AGENTS.md now holds the rule
("Documentation synchronization"). The pull-request template carries a checklist,
and CI runs `scripts/check-docs-impact.mjs` on pull requests: a change to product
files (`src/` outside tests, `public/`, `package.json`, `scripts/`, workflows,
`next.config.ts`) must also change `docs/setup-status.md` or `docs/decisions.md`,
and changes under `public/` must also change `docs/assets.md`. A pull request may
opt out with a line `Docs-Impact: none - <reason>`. The check is a minimum, not proof
that the documentation is correct. It runs on pull requests only; direct pushes to
`main` skip it because no branch protection requires it (see "Repository access and
light branch protection", 2026-11-05).

## Body mission start controls and home mission card - 2026-11-05

Status: implemented and deployed (PR #42).

The persistent `Comenzar` button is removed; it only reopened the explanation and
looked like a start control. The `?` button remains the way to replay the
explanation. The explanation has one `Empezar` button instead of two identical
ones. The home card "Tu pr�xima misi�n" now links to `/scienceworld/body/` instead of
the "in preparation" text. This supersedes the `Comenzar` sentence in the
2026-11-04 body-parts entry.

## Brand name in the UI - 2026-11-05

Status: observed; formal naming still open.

The UI brand, page title and navigation show **CHISPITAS** (home page decision,
2026-11-01). The 2026-10-29 entry names the Spanish product **Aventura Animal**;
the UI no longer shows that name. The owner should confirm which name is the
formal Spanish product name. Browser storage keys keep their original
`tier-abenteuer` identifiers for profile compatibility.

## Body-parts matching mission - 2026-11-04

The `/learn` entry offers a silent body-parts matching mission for nine English
words in two rounds. The player may drag a word card or select it and a target.
The seven-stop adventure path uses the owner's supplied landscape, cropped to a
local WebP strip, with the owner's dragon overlaid. Visiting the mission starts
an unstarted run automatically; the first-run explanation is shown once and
can be skipped. (Superseded 2026-11-05: the `Comenzar` button was removed and the
`?` button replays the explanation.) Round two uses a full-body illustration of the same girl in the
homepage artwork's style, with arms stretched horizontally to the sides and
legs apart for clear target separation. The body-parts mission uses
the first two stations: the dragon advances when Continue opens Round 2, then
again when the mission is completed. Replay does not reset reached stations.
The visible path has no numeric counter. Face targets and the body target
configuration live with the learning feature. A profile-schema-v4 migration
preserves existing profiles and adds
versioned mission progress. The profile service persists each placement and
records mission progress. The original round and completion rewards were
superseded by "Star economy and Friend care". Errors, hints and demonstration
steps never grant or deduct stars. The mission practices vocabulary without recording mastery.
Review Spanish copy and asset suitability before a child pilot.

## Visual review in Codex browser - 2026-11-03

Every GUI implementation or change receives a visual review by Codex in a
browser available in this environment. Do not ask the owner to provide or
operate their personal laptop browser. Review relevant viewport sizes and
interactions for the change, and include the result of this review when
reporting verification. This applies throughout the project.

## Efficient implementation and verification - 2026-11-02

Keep routine implementation focused and deliver a useful local result promptly.
Scale local checks to the risk of the change: use a focused review and narrow
check for copy, styling and isolated UI changes; run relevant tests for behavior
and shared contracts. Do not weaken the comprehensive pull-request CI gate or
the required checks before a live release. Batch related small changes for a
release when appropriate. During CI and deployment, use longer waits, report
meaningful progress and avoid repeated unchanged status polling. Timebox failed
tool operations and do not retry the same unsuccessful approach without a reason.
For longer work, provide a useful intermediate result and communicate blockers.

## Star shop launch - 2026-11-02

The `/shop` page follows the CHISPITAS site layout and does not feature a
specific avatar. Every profile starts with 100 spendable stars. A one-time
schema migration tops existing balances below 100 up to 100 and preserves
higher balances; later purchases and rewards change the balance normally.
Buying one apple costs one star
and adds one apple to the locally persisted inventory in the same profile
transition. The visible filters are `Todo`, `Comida y bebida` and `Cueva`.
Apple is the only purchasable item at launch; water, cave bed and cave plant are
visible as upcoming items. The shop displays the star balance and apple count.

## Water purchase and dragon animation - 2026-11-04

Water becomes a purchasable consumable for one star. Buying water deducts one
star and increments the current profile's water inventory in one saved
transition. The cave displays water above the apple, including a visible grey
icon when its count is zero. Dragging water to the dragon on pointer or touch
devices consumes one saved unit and temporarily replaces the sleeping GIF with
the owner's transparent water-drinking GIF; the sleeping GIF returns after the
three-second animation. Failed saves do not consume inventory or start the
animation. Water and apple inventory are shown separately in the shop pantry.

## Local Next.js bundler - 2026-11-02

The `dev` and `build` scripts use Next.js's supported Webpack mode. In this
restricted environment, Turbopack's PostCSS child process repeatedly exited
before completing its socket handshake; the worker-thread alternative is
disabled by the installed Next.js version on Node 24.21.0 because of a known
Node worker teardown risk. Webpack production builds and Playwright browser
checks pass. This keeps local preview and static export builds reproducible.

## MVP scope is advisory - 2026-11-02

The MVP in `docs/mvp.md` and `docs/mvp-development-plan-1.1.md` is the
recommended starting scope, not a mandatory product boundary or approval gate.
The owner may select features from the master plan or request other expansions
without first completing the MVP. Keep the MVP documents as the implementation
baseline and update them when an approved scope choice changes their requirements.
Other recorded product, privacy, quality and architecture decisions remain in
effect unless the owner changes them explicitly.

## Solo development model - 2026-11-02

The owner is the sole maintainer. Work proceeds sequentially, one task at a time.
There is no second-developer role split, separate account/clone/chat, handover
requirement or independent-review prerequisite. Use a feature branch, preserve
existing local changes, keep shared contracts in their canonical files, and run
the required automated checks before an explicitly authorized release.

Keep existing CI checks and GitHub protections. Do not configure a second-person
approval requirement for this solo project. Effective repository settings have
not been verified; check them before relying on them or changing them.

## Local Playwright instructions - 2026-11-02

The owner removed the local instruction to run Playwright E2E tests for routine
implementation work. The E2E tests and CI checks remain unchanged.

## Dependency security and updates - 2026-11-02

GitHub's dependency graph, Dependabot alerts and Dependabot security updates are
enabled. `.github/dependabot.yml` schedules weekly version updates for npm and
GitHub Actions, with at most five open update pull requests per ecosystem.
Review update pull requests and require the repository's normal checks before
merging them.

## Companion cave - 2026-11-02

Implemented and deployed. The "Mi peque�o amigo" tile opens `/avatar`, which
initially showed an empty framed cave. The browser's local time selects day from
06:00 to 17:59 and night from 18:00 to 05:59. The cave backgrounds remain
separate from character, furniture and decor overlays. The original release had
no placement or customization. PR #12 and Pages workflow #39 passed repository, quality, build and
Playwright checks; workflow #39 deployed the tested static artifact. The cave
view must fit the browser viewport without page scrolling; responsive behavior
has been checked locally in desktop, portrait and landscape browser sizes.

## Sleeping dragon in the companion cave - 2026-11-02

The owner commissioned one sleeping-dragon GIF overlay in `/avatar`, placed at
the red mark in the supplied cave screenshot. Its position is fixed relative to
the cave artwork at approximately 51% from the left and 69% from the top. The
overlay is not draggable and adds no inventory or room customization. The GIF
was generated locally from the owner's character reference. Responsive visual
review is required before this implementation is considered verified; media
rights and owner review remain prerequisites before a child pilot.

## Apple display in the companion cave - 2026-11-03

The companion cave displays the locally bundled shop apple to the right of the
cave artwork, inside the cave scene. Its appearance follows the active profile's
persisted apple inventory: show the purchased count with a normal apple when
available, and keep a greyed-out apple visible when the count is zero. The owner
later approved feeding the dragon by dragging an apple onto it on both laptop and
touch devices. One apple is removed through the profile service when the drop is
saved; the eating GIF temporarily replaces the sleeping GIF, then the sleeping
GIF returns. Feeding does not start when no apple is available or the profile
cannot save.

## Pages release workflow - 2026-11-01

Build and browser-test the static export on each pull request. After merge, reuse
that artifact only when its successful PR run, PR number and source-tree hash
match the current `main` tree. If the exact artifact is unavailable or does not
match, run the full build and browser checks on `main`. Manual dispatch from
`main` always runs the full checks. Publish the validated artifact and keep
Pages write and OIDC permissions scoped to the deploy job.

## CHISPITAS home page - 2026-11-01

Use the approved bright illustrated storybook style, rounded pastel tiles and
five icon-led navigation items. (Navigation labels and tile titles later became
English-first, see 2026-11-05.) UI remains Spanish; English is limited to the
learning subject and vocabulary. The Science tile remains a preview. The map
tile preview was superseded by "Adventure Map prototype". Use the
real profile star balance; do not invent progress, daily limits or reward state.
This decision adds no new game, account, curriculum or economy behavior.

## World map direction - 2026-10-29

The home-page mission entry leads to a small animal world map before a mission.
The map concept remains exploratory; locations, labels and interactions are
not final. This direction does not expand the current MVP's game or content
count. Verify asset rights before product use.

## Product name - 2026-10-29

The Spanish product name is **Aventura Animal**. (Partly superseded in the UI by the
CHISPITAS brand, see 2026-11-05; formal naming is open.) English project
documentation and package metadata use **Animal Adventure**. Existing browser storage keys
remain unchanged for compatibility.

## Repository and child-pilot requirements - 2026-10-31

The repository is public and GitHub Pages publishes from `main` at
https://ae22589.github.io/educational-gaming-platform/. Use only local media;
review asset rights, child-data privacy, accessibility and age-appropriate
Spanish before any child pilot. (Branch protection was set up on 2026-11-05, see
the entry "Repository access and light branch protection".)

## Documentation and decision records

Project documentation is English; product UI remains Spanish and animal
vocabulary/audio remains English. Record confirmed decisions and unresolved
prerequisites here and update affected specifications. Keep proposed, accepted,
implemented and verified states distinct. Chat history is not the project
source of truth.
## Shared Adventure Map preview - 2026-11-09

Superseded by "Adventure Map sections and level cap".

The Adventure Map presents one illustrated world for all subjects. Every completed
unit contributes one step to a shared progression count, independent of its
subject. The owner supplied overview and Bosque Encantado detail images. The
green play control on the overview switches to the five-step Bosque Encantado
image in place. The left summary shows its return button only in the detail
view. No text is shown beneath either map image. Illustrated map
checkpoints have no actions. The sidebar uses English progress labels and
placeholder values of two English units, one Science unit and twelve stars.
Stars remain independent of unit completion. Real curriculum and game data
remain pending.

## English World unit catalog - 2026-11-09

The catalog uses the ten owner-provided English titles with short Spanish descriptions. Unit URLs are exported as static preview pages. Each card uses a separate text-free generated WebP illustration. Cards follow the rainbow color order. Buttons use the English label "Explore this topic."

## Science World unit catalog - 2026-11-10

Science World opens from the homepage and shares the English World catalog component, card styles and responsive grid. The six owner-provided titles link to unit pages. My Amazing Body! opens the existing body-parts mission at `/scienceworld/body/`, replacing its Science World preview and the former mission URL. The homepage and missions index link to the new route. The mission returns to the Science World catalog and retains its existing mission ID for saved progress. The five other units keep their static previews. Each unit uses its corresponding owner-provided illustration, cropped from a single sticker sheet and encoded as lossless WebP.

## English World Sports activities - 2026-11-11

The Sports unit offers Picture Match, Mystery Word, Build a Phrase, See It,
Hear It, Spell It, Letter Scramble, Word Hunt, Look & Find, and Play, Go, Do,
Wear? Selecting a game opens its
play area below the menu. The games use the 16 owner-provided vocabulary terms
with Spanish instructions and English answers. Phrase tiles support drag and
tap. Spelling uses a local English browser voice when available and always
offers a visual clue.

Sports tracks correct answers and mistakes per run. Its original first-try
reward was superseded by "Star economy and Friend care". In Word Hunt, an invalid
guess uses up the first try for the next word found. After a completed run, the
game card shows a star filled to the best first-try score for that page visit.
Picture Match plays separate sounds for correct and incorrect answers and
shuffles the next run. In Build a Phrase, the eraser clears the draft and the
Check button gives feedback.

Look & Find counts spelling and finding the object as one question. A mistake
at either step makes that question ineligible for a star. Every round uses
the same illustrated park and fixed object positions. Tap targets are visually
unmarked until the correct object is found. Play, Go, Do, Wear?
uses the sports vocabulary and adds gymnastics for the Do group. The bat and
racket go in Play. Each prompt shows the full phrase with the verb blank.

## Workbook curriculum - 2026-11-14

Use a private Excel source for both subject catalogs and publish only the
whitelisted curriculum export. Keep unit IDs stable and statically export them
under /unit/ for GitHub Pages. Workbook row order controls the catalog. English
and Science describe subjects, while the title language is independent. Existing
Sports and Seasons game menus and the body-parts mission retain their routes.
Document the import and release prerequisites in [Workbook curriculum](curriculum-import.md).

The homepage welcome panel is the only place students see grade selection.
Primaria 2 is selected and available, and Primaria 1 and 3-6 are disabled.
Each world opens the single book for its subject and the available grade.

## Grade card artwork - 2026-11-15

Use six original, glossy fantasy illustrations for the primary grade cards,
inspired by the visual style of the owner's reference. The subjects progress
from familiar classroom objects to science, exploration and astronomy.

Before grade selection, the homepage activity cards are hidden.
The grade picker is in Spanish. Selecting Primaria 2 reveals the activity cards
and replaces the picker with a navigation tag for the rest of the browser session.
Position the background star just below the navigation.

Science World centers three equal-width cards per desktop row. Both world
catalogs use the existing back-link treatment for a direct return home.

## Science World Healthy Habits activities - 2026-11-15

Superseded by Healthy Habits subsection games - 2026-11-16. The initial
four-term starter set is replaced by workbook vocabulary for each subsection.

## Workbook subsection navigation - 2026-11-15

The workbook subject chooses the world. A section marked Yes uses the
ordered List of Sub Sections to build its cards and static game pages.
Sections with subsections show a bilingual, image-free topic list on the
section route. Number topics in workbook order and use a pastel rainbow palette
for the cards. Show the English title above the smaller Spanish translation
on both screens. Selecting a topic opens a separate game page with a breadcrumb
back to its parent section. The initial Health and the body starter assignment
is superseded by Healthy Habits subsection games - 2026-11-16. Topics with no
assigned activities show an availability message.

## Healthy Habits subsection games - 2026-11-16

Use `subsection_games` to assign ordered game menus to individual subsections.
Healthy Habits uses the six existing practice formats in each of its nine
subsections, with vocabulary limited to the matching workbook group. Show
the Spanish translation as a clue when a vocabulary image is absent. The
source workbook has one blank English term in row 327, which is excluded
until corrected. The games continue to give practice feedback without profile
rewards.

## Vocabulary icon sourcing - 2026-11-16

The Sports fallback pictures are emoji or a CSS drawing, not downloaded workbook assets. For the `Find` entries with clear icon clues, use 46 OpenMoji 72 x 72 PNG sources converted to lossless WebP without resizing. Credit OpenMoji on the site and in the asset register under CC BY-SA 4.0. Keep 22 uncertain entries as `Find`. Publish the safe public export and path mapping while the source workbook awaits explicit authorization for GitHub upload.

## Approved source workbook upload - 2026-11-16

The owner explicitly authorized uploading the complete Excel workbook, including any private columns, to the public GitHub repository. Track `docs/SectionList.xlsx` and allow the importer to read it directly. The public generated JSON still exports only the fixed curriculum fields.

## Supplied vocabulary artwork - 2026-11-17

Use the ten owner-supplied illustrations for An omelette, Breakfast, Cereals, Fizzy drink, Fruits, Good posture, Hairbrush, Ham, Joint and Lentils. Store transparent lossless WebP under the existing curriculum subsection folders, update the source workbook ImagePath cells, and regenerate curriculum data. Existing game image rendering uses these paths.

## Supplied vocabulary batch 2 - 2026-11-17

Add 39 supplied illustrations for 11 food/hygiene/safety terms, 13 colors and 15 pets. Update 41 source workbook image cells, including the additional English Snake and Swimming pool entries. Match the word meaning and subsection: color Orange and pet Fish must not overwrite food illustrations. English Colors and Animals remain upcoming activity topics; this asset update does not assign new games. Existing Science games use the new workbook paths. Preserve workbook metadata, filters and formatting.

## Science artwork protection and Spanish clues - 2026-11-17

Use new supplied vocabulary illustrations to replace sourced icons, retaining existing developer-created artwork and all body-game assets. Add new vocabulary files rather than overwriting or deleting any pre-existing public asset. Keep current custom Apple, Water and Knee pads references, saving new variants separately. Update 83 source workbook cells and regenerate curriculum data. Spanish fallback clues use a dedicated responsive text style, with wrapping and content-driven height instead of the fixed icon font and height. This applies to all shared practice games; body mission artwork and game logic remain unchanged.

## My Little Friend - 2026-11-20

Save one chosen avatar, name, and first-save local calendar date per browser. Editing the name or avatar preserves the birthday. Happiness and cleanliness start full and hunger starts empty. The indicators display starting values. Reuse existing artwork and link the Little Dragon profile to the existing cave.

The picker uses ten choices from the supplied reference. The existing Little Dragon artwork is retained and nine portraits are cropped from the supplied image. Previously saved characters remain valid. The Save button, care labels and birthday use English.

Use a compact two-row picker on a plain page background. Keep the shared navigation and footer compact on this route, and label the edit form's dismissal button Cancel.

My Little Friend reuses the Star Shop cream panel and botanical title artwork, with compact spacing and the existing avatar controls.

All routes share the same responsive primary header dimensions and colors. The homepage keeps its three existing destinations in the shared four-column grid. My Little Friend leaves a small gap below the shared header.

Use the previous homepage's navigation tile height, artwork size and corner radius at each breakpoint across the site. Four equal columns keep tile widths consistent across routes and retain the interior-page Home link.

## Worksheet shortcuts - 2026-11-20

Use the workbook's worksheet registry for "Imprimir fichas" on section and topic
pages. A section includes all PDFs in its topics. A topic uses its stable
workbook ID to select its own PDFs. Hide the action when there are zero PDFs,
open a single PDF in a new tab, and open the prefiltered Worksheets list when
there are multiple PDFs.

## Food and Drinks categorization games - 2026-11-20

Food and Drinks adds Food Group Sort and Find the Food. Both use the shared practice interface and the subsection's illustrated vocabulary. The groups are Energy, Vitamins & Fibre, and Growth.

Both games use the 18 foods in the three groups from the supplied curriculum chart. Water is shown separately in the chart and is outside the three sorting groups.

## English single-word vocabulary audio - 2026-12-05

Fill missing English vocabulary audio for single words, including hyphenated words. Reuse clips across repeated pronunciations. Generate missing clips with Piper Cori high at the established pace and link the mono MP3s from `english_vocabulary_list.AudioPath`. Multi-word phrases and entries combining forms are outside this batch. Support singular food and equipment names from the workbook as well as existing plural entries. Preserve the wording of the original grammar sentences.

## Science single-word vocabulary audio - 2026-12-05

Fill missing Science audio for single words, including hyphenated words. Reuse an existing clip when it matches the pronunciation. Generate missing clips with Piper Cori high at the established pace and link the mono MP3s from `science_vocabulary_list.AudioPath`. Multi-word phrases stay outside this batch.

## Social Science single-word vocabulary audio - 2026-12-05

Fill missing Social Science vocabulary audio for single words, including hyphenated words. Reuse clips across repeated pronunciations. Generate missing clips with Piper Cori high at the established pace and link the mono MP3s from `socialscience_vocabulary_list.AudioPath`. Multi-word phrases and entries combining forms are outside this batch.

## Picture Match pronunciation timing - 2026-12-05

After a correct Picture Match answer, keep Continuar disabled until the word recording ends. Enable the button immediately when there is no recording, or when playback fails.

## British English vocabulary audio pilot - 2026-11-21

Start with 20 vocabulary clips in a female British English voice. Store the
MP3s under `public/audio/en-gb/` and link them from `vocabulary_list.AudioPath`.
Use the same clip for repeated vocabulary with the same pronunciation. Review
the pilot before expanding the library or changing game playback.

The owner requested the same treatment for the remaining workbook vocabulary.
The library uses the same Cori voice and pace throughout. Existing clips and
paths are reused. Playback integration is a separate change.

Picture Match replaces the correct-answer tone with the pronunciation and
keeps the retry tone. Mystery Word plays the pronunciation on a correct letter
selection. Both use the workbook's audio paths. Shared games
in English and Science show "Stars". The original first-try reward rule was
superseded by "Star economy and Friend care".

Spelling uses the workbook recording for "Listen." Build a Phrase and Letter
Scramble play the recording after a correct "Check." Sports and Seasons use
separate recordings of the full sentences shown in Build a Phrase.

Pronounce the associated term on correct answers in the remaining shared
games and on correct placement in the body-parts mission. Keep "Stars"
between the game list and the active panel.

On the mobile homepage, prioritize the four main activity cards with more
height. Use a compact illustrated row for the three quick links underneath
and left-align the brand when the header stacks.

## Vocabulary images in Picture Match - 2026-11-22

Offer Picture Match on section and topic pages whenever workbook vocabulary
has a public image. Use the section or topic's illustrated entries and retain
distinct illustrations of the same spelling. Keep the existing workbook game
assignments and the body-parts mission. Treat `missing` as a workbook image
placeholder.

## Additional English vocabulary illustrations - 2026-11-22

Use the 13 supplied lossless WebP illustrations for the previously missing
Seasons, Animals, and Places and Activities vocabulary. Keep Stop marked
missing until artwork is available.

## Science Section 3 subsections

Use the seven workbook topics for Discover the Animal Kingdom! and the existing
bilingual subsection layout. Reuse existing vocabulary artwork for the same
meaning, keeping different senses such as a sports bat and an animal separate.


## Animal Kingdom vocabulary illustrations

Use the 19 supplied illustrations across the Animal Kingdom topics. Share
Antenna and Butterfly artwork across their repeated rows. Preserve the
English sports Bat illustration and use the animal artwork for Murciélago.

## Workbook game assignment source (2026-11-29)

English World game menus open on Vocabulario and offer a Gramática tab.
The workbook's `list_of_games.Category` classifies Build a Phrase as Grammar.

Keep `list_of_games` as the Vocabulary and Grammar game catalog. Assign section and subsection games in `Books_main_sub_sections.GameTypes`; regenerate `curriculum.generated.json` after editing the workbook. Merge the two subject vocabulary sheets during import. Treat `Find Image` and `No image` as missing pictures rather than public paths. Preserve existing GitHub assets and functionality.

## English World grammar coverage

Units 1–9 use workbook assignments for five grammar games per unit. Sports
uses Go or Play? as its sorting game and the other units use Grammar Sort
with their own patterns. Basics and its topics offer vocabulary practice.
Keep at least one playable question per workbook grammar ID. The curriculum
import checks the question bank against the workbook before the site builds.

## Social Science vocabulary media

Reuse illustrations from the published vocabulary library when the meaning
matches, and reuse British English audio for the same pronunciation. Record
`no image` and `no audio` in the workbook when a matching asset is unavailable.

## Science vocabulary illustrations

Use simple illustrations with verifiable reuse terms for Science vocabulary.
Record each new image's source and license in the asset register. Reuse one
path across sections for the same meaning and keep different meanings distinct.
The workbook marker `No image found` keeps the image blank during import,
including when another section uses the same spelling and translation.

## Star Shop room editor

The /starshop design uses large scrolling product cards and a room preview. Buying food or cleaning immediately refills its meter. Toys, clothes, and room items are permanent purchases. Room items can be previewed before purchase, and owned room items can be placed again for free.

The expanded Food selection follows the existing apple illustration style.
The six new meals share a local lossless WebP atlas and use the same immediate
Food refill as the other Food purchases.

Place the paid shower and bath actions beside the Cleanliness meter in the
Cleaning tab. Charge only when Cleanliness is below full. Save the star
deduction and refill together and keep these actions out of My Collection.

Group the Clothes catalog into Tops, Bottoms, Dress-Up, and Accessories. Keep
existing item IDs so accessories purchased before the grouping remain owned.

Use the existing transparent character artwork for the dragon and water
creature in the room preview so the room shows behind them.

Use a sunny garden for the view through the room window. Save purchased
curtains in their own room slot so they can be swapped independently of the
wall and furniture choices.

Link the homepage Star Shop chest image to `/starshop` and keep the existing
store text link pointed at `/shop`.

## Shared friend care display

Use the same icon meters and saved care values in My Friend and Star Shop.
Keep the friend portrait and care meters present across Star Shop categories,
with a left column on wide screens and a panel above the shop on phones.
In Room, place the preview below the decoration category controls and above
the selected category’s item cards.
Render the friend above room decorations. The My Friend details action
“Cambiar de amigo” reopens the existing companion picker.

## Star economy and Friend care

Each identifiable question can earn one star on its first correct answer. Wrong answers do not change the balance. Existing earned ledger amounts carry forward. The map uses 100 lifetime stars per level. The original fixed food and cleaning prices were superseded by "Star Shop care pricing". Care loses 15 points per day and saved care values and purchases are shared across the Friend and Star Shop views. A first purchase of a permanent item adds one Happiness point per star spent, up to 100. Product cards display the price without a Happiness boost label.

## Star Shop care pricing

Food and cleaning purchases, including showers and baths, cost one star per point actually restored. At full care, the shop disables repeatable care purchases. Permanent items keep their catalog prices and grant Happiness on the first purchase. The shop displays each purchase price and the current meters.

## Star Shop catalog expansion

Expand the Star Shop to 16 foods and 16 toys. Add Paella, Tortilla de Patatas and Gazpacho alongside other foods. Place the new dresses in Dress-Up, with new tops and bottoms in their existing categories. Use the existing product cards, care pricing and ownership flow.

## Star Shop grooming and clothing collections

Keep 16 buyable product cards in Cleaning and in each Clothes category: Tops, Bottoms, Dress-Up, and Accessories. Treat Shower and Bath as separate Cleanliness actions beside the meter. Grooming consumables restore Cleanliness through the same care purchase flow as cleaning supplies.

## Friend entry and Star Shop room artwork

Open the companion picker only for a new profile or when the player chooses
to switch friends. Enable all ten catalog companions. Open the care and
birthday view after choosing or naming a companion and when returning to
My Friend. Link its Star Shop action to /starshop/. Keep the two interactive
caves available from the details view. In Star Shop, use the existing daytime
cave backgrounds for Chispitas and the Water Creature, with furniture and
companions rendered above the artwork.

## Transparent Star Shop room sprites

Use transparent character sprites for every companion in the room editor so
the room artwork shows around each character. Reuse the dragon and Water
Creature sprites. Derive separate cutouts from the other eight companion
portraits for the room editor.

## Adventure Map sections and level cap

The map displays seven consecutive sections of ten levels. Each 100 lifetime
stars completes one level. The route automatically displays the section that
contains the next level. Level 70 completes the adventure at 7,000 lifetime
stars and keeps the final section visible. Further earnings still count in
the ledger and the shop balance. Each illustrated section shows numbered checkpoints with distinct
completed, next, and locked states. The winding layout was superseded by
"Adventure Map friend marker". Checkpoints have no navigation action. The overview and return
controls are retired.

## Adventure Map section backgrounds

Superseded by "Adventure Map GitHub artwork".

Give each of the seven sections its own full-board storybook landscape.
Use the earlier illustrated world map as the visual reference. Keep section
titles, checkpoint numbers, and progress indicators in HTML. Apply contrast
layers above the decorative artwork.

## Adventure Map friend marker

Place freestanding numbered stepping stones directly on the section illustration,
in the sequence of the earlier map. Give each step a raised stone base and
use lilac and slate for locked steps and warm gold rims for completed and
next steps, following the original map artwork. Use a brighter rim and glow
for the next step. Place the steps in one row, ordered left to right.
On narrow screens the row scrolls horizontally and opens at the friend's
current step. Keep star totals in the progress panel. The latest-completed friend placement was superseded by "Adventure Map
checkpoint milestones". Keep the friend on level 70
after completion. Reuse the Star Shop character cutouts for catalog friends
and the existing portraits for legacy friends.

## Adventure Map GitHub artwork

Show the numbered level view directly for each section of ten. Use the
original GitHub forest map scene as the shared background, with its baked
checkpoint numbers, star ratings, labels and controls removed. Keep the
lifetime reward ledger as the source for one level per 100 earned stars.

## Adventure Map checkpoint milestones

Show three stars beneath each numbered step. Within a level, fill one at
33 earned stars, two at 66, and three at 100. At 100 the completed step
keeps its three stars and the friend moves to the next step. Keep the
friend on level 70 after completion. Count lifetime earnings and derive
the display from the ledger. Match the proportions of the deployed desktop
map and give the mobile artwork a taller minimum height.
