# Workbook curriculum

The editable source is `docs/SectionList.xlsx`. Run `npm run import:curriculum`
from the repository root with Python 3.10 or later on PATH. `npm run build` runs
the same import before the static export, including for GitHub Pages.

Errors identify the workbook cell where possible and leave the previous
`src/features/curriculum/curriculum.generated.json` in place. Review the workbook
and generated public fields before release.

English World game menus use the `list_of_games` categories for the
Vocabulario and Gramática tabs. Keep game names consistent with their
`GameTypes` assignments. Build a Phrase is categorized as Grammar.

The five English grammar games use question and phrase sets in
`src/features/curriculum/grammar-practice.ts`. Write prompts against the unit's
`english_grammar` learning points and its vocabulary. Each quiz round lists
the correct answer first, followed by its alternatives. Each phrase round
links a workbook vocabulary term to a sentence and a Spanish clue.
Basics (Unit 0) is vocabulary-only.

`src/features/curriculum/grammar-topic-questions.json` maps each
`english_grammar.Grammar ID` to at least one playable question. The importer
checks that every listed topic has a question and that all question IDs exist in
the workbook. Prompts with one blank appear in Fill in the Blanks. Other prompts
appear in Choose the Correct Answer.

## Sections and subsections

Use the `Books_main_sub_sections` tab and keep rows in display order.

1. Add a main row for each section. Set `Subject` and `Path` to `English` and
   `englishworld`, `Science` and `scienceworld`, or `Social Science` and
   `socialscienceworld`. Enter the `Grade`
   (for example, `Primary 2`), `Book Reference` (for example, `Book1`), and
   matching `Book ID` (for example, `english-2-b1`).
2. Set a stable `Section ID` starting with the book ID and a hyphen. Enter
   `Section Number`, `Section Name English`, `Section Name Spanish` and
   optionally `Section Description in Spanish`. Set `Sub Section Yes/No` to
   `No` and leave the subsection fields blank. Both world catalogs show
   `Section Number` on their cards. Zero is valid.
3. For each subsection, add a row with the same book and section details.
   Set `Sub Section Yes/No` to `Yes` and fill in `Sub Section ID`,
   `Sub Section Name English` and `Sub Section Name Spanish`. Keep the
   subsection ID stable, for example `science-2-b2-s02-02`. The worksheets
   page shows section titles in Spanish and English in workbook row order.
   It selects the book automatically when the grade has only one available.
   Its subject and section buttons use the homepage's Science green and English purple.
4. Enter a public WebP path in `ImagePath` for a section card or subsection
   page, for example `/scienceworld/healthy-habits.webp`. Leave the cell blank
   if there is no image. Register new assets in [the asset register](assets.md).
5. Enter supported games in `GameTypes` on the section or subsection row.
   Separate them with semicolons in the order they should appear. Older
   workbooks with no inline subsection games can still use `subsection_games`.
   When implementing a new game, add its display name once to `list_of_games`
   and assign it in the relevant `GameTypes` cell.

Units export at `/unit/<Section ID>/`. Topic game pages use
`/unit/<Section ID>/subsection/<English-title-slug>/`. The current world
catalogs display their corresponding Primaria 2 book.

## Vocabulary and pictures

In `english_vocabulary_list`, `science_vocabulary_list`,
`socialscience_vocabulary_list` or the legacy combined `vocabulary_list`,
use `Section ID`, `Sub Section ID`,
`Sub Section Name English`, `English word`, `Spanish translation` and
`ImagePath`. The subsection ID links a vocabulary row to its topic. Leave
the subsection fields blank for general section vocabulary.

Use public WebP paths such as `/vocabulary/<subject>/<Section ID>/<topic-or-general>/<word>.webp`.
Blank, `No image`, `Find` and `missing` provide no image of their own. Picture Match uses
entries with images and is available on section and topic pages with illustrated vocabulary. Other practice games can use the Spanish clue. See the
[OpenMoji image mapping](vocabulary-image-map.md) for earlier sourced artwork.
Keep duplicate vocabulary rows. Reuse the same image path for the same word
and meaning when the same artwork fits. The importer fills empty image paths
using the first available image for the same English term and Spanish translation.
It keeps explicit paths and matches missing images ignoring case and alternatives
such as `Enfadado/a` versus `Enfadado`. Distinct senses use distinct translations,
for example `Naranja (color)` and `Naranja`.

## Printable worksheets

Put files in `public/worksheets/<subject>/<Section ID>/<topic-or-general>/`
and register them in [the asset register](assets.md). Use `english` or
`science` for the subject and lowercase `.pdf` or `.docx` filenames with
letters, digits, hyphens or underscores.

Fill in `Worksheets Path` on the main section row or subsection row. Leave
it blank when no file is available. Separate multiple paths with semicolons
or line breaks. The site adds the GitHub Pages base path.

| Section ID | Sub Section ID | Worksheets Path |
| --- | --- | --- |
| `science-2-b2-s02` | `science-2-b2-s02-02` | `/worksheets/science/science-2-b2-s02/healthcare-and-illnesses/healthcare-and-illnesses.pdf` |
| `science-2-b2-s02` | *(blank)* | `/worksheets/science/science-2-b2-s02/general/repaso-habitos.pdf` |
| `english-2-b1-s01` | *(blank)* | `/worksheets/english/english-2-b1-s01/general/deportes.docx` |

The first example is in the workbook. Add the other paths only after the
files exist. Use the topic's English-title slug or stable subsection ID
as its folder. Use `general` on a main section row.

The whole-section view includes all topic worksheets and files assigned
directly to the section. Each topic view shows its own files. PDFs open
in the browser's print-capable viewer. Word files download for opening
and printing in a compatible editor.

Commit the worksheet file and the updated `docs/SectionList.xlsx` together.
The next site build imports the workbook and lists the worksheet on the
Worksheets page. Section and topic game screens use that same import for the
printer icon and “Imprimir fichas” link. One matching PDF opens in a new tab.
Multiple matching PDFs open the Worksheets page with the section or topic
already selected.

Older workbooks using `Books_sections_games` can still be imported.
Their optional `worksheets` tab uses `Section ID`, `Subsection ID`,
`Worksheet Title` and `Worksheet Path`.

To preview the GitHub Pages export in PowerShell, set
`$env:GITHUB_ACTIONS = "true"`, run `npm run build`, then `npm run start`.
Open http://127.0.0.1:3000/educational-gaming-platform/worksheets/.

## Vocabulary pronunciation audio

`vocabulary_list.AudioPath` links English terms and phrases to their MP3s,
for example `/audio/en-gb/helmet.mp3`. Repeated terms with the same
pronunciation share one path. Rows with no English term have no audio path.
The importer exports these as `audioPath` for the shared vocabulary games.
Build a Phrase uses the workbook clip when it displays the vocabulary phrase,
and a separate sentence recording for the Sports and Seasons prompts.

## Current workbook layout

The current `docs/SectionList.xlsx` assigns semicolon-separated game names in `Books_main_sub_sections.GameTypes` on the appropriate section or subsection row. `list_of_games` catalogs game types and does not assign them. The importer merges `english_vocabulary_list` and `science_vocabulary_list` by their stable section and subsection IDs, then exports the game assignments to `src/features/curriculum/curriculum.generated.json`. Run `python -X utf8 scripts/import-curriculum.py docs/SectionList.xlsx` and rebuild after editing the workbook. A listed game appears only when its activity is implemented and has suitable vocabulary. `Find Image` indicates no picture for Picture Match.

## Social Science World

The Social Science World catalog reads Book3 titles and Spanish descriptions
from `Books_main_sub_sections`. Like the English and Science books, Book3 is
for Primary 2. It retains the stable ID `socialscience-2-b3`. Its separate
vocabulary sheet remains in the workbook for future activities.
