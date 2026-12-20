# CLAUDE.md: مشجرة الأفعال (arabic-verbs)

Handoff notes from the claude.ai conversation where this project was built (7 Nov – 20 Dec 2026).
Read this before changing anything.

## What this is

An interactive "مشجرة" (classification tree) of Arabic verb types in علم الصرف, built from one
page of a PDF: «وثائق علم الصرف — الوثيقة [٧٦]: علم الصرف (الأفعال) / تصنيف الأفعال», published by
the platform «لسان مبين» (https://lm.edu.sa/). The owner (Sudo / Talib) will embed or link it on that
site and has shown it to the professor behind the material.

- Live site (GitHub Pages, branch `main`, root): https://taliblabs.github.io/arabic-verbs/
- Repo: https://github.com/TalibLabs/arabic-verbs
- An earlier copy also exists as a claude.ai artifact; GitHub is now the source of truth.

## Files

- `index.html`: the whole app in one self-contained file (HTML + CSS + vanilla JS, no build step,
  no dependencies apart from Google Fonts).
- `مشجرة-تصنيف-الأفعال.html`: an identical copy kept for older links. **Keep both files
  byte-identical**: after editing `index.html`, run `cp index.html مشجرة-تصنيف-الأفعال.html`.
- `README.md`: Arabic description, live link and feature list. Update it when features change.
- The only source is `الصرف.pdf`. `تعديلات-وثائق-المدخل.pdf` (620 pp., «وثائق المدخل إلى النحو والصرف والإملاء») is a
  different course: the owner says not to work on it. `النظرة-الشاملة.pdf` (2 pp.) is doc 3's map, already in `sarf.html`.
- `.gitignore` ignores `*.pdf`, so the source PDF is not in the repo. Ask the owner for
  `sarf-doc-76.pdf` if you need to recheck the content.

## The مشجرة العلم (`sarf.html`, 20 Dec 2026): the main goal

One tree for the whole science, on the shared engine (`assets/`): root علم الصرف → ما يدخل فيه من الكلمات ·
الأفعال المتصرفة (تصنيفها: the six branches with docs 4–75 folded in; تصريفها) · الأسماء المتمكنة · العمليات الصرفية
(the last two are stubs from doc 3, as the course doesn't expand them). Each node gets its definition and a few
examples (2–6) taken from the PDF, never the full lists. It opens on the four main branches (`mainDepth: 1`,
`openAll: false`). Grow this tree; don't add per-document pages.

## Course pages (`docs/`, pilot started 20 Dec 2026)

The whole course PDF is `الصرف.pdf` (759 pages, 77 documents, not in git); `docs-index.md` maps it.
Doc 76 is the closing summary of the skill «مهارة تصنيف الأفعال»; docs 4–75 expand its six branches.

- `docs/NN.html` = one page per course document (NN = document number); `docs/index.html` lists them.
  Built so far: 01, 03, 04, 05, 06, 07, 08, 09–14, 71, 72 (reading order in that sequence, then `../index.html`). Each page sets `window.TREE` and loads `assets/tree.js` + `assets/tree.css`.
- Lesson pages (09–14: one باب each, with its example verbs by category) are generated from `_work/data/NN.txt`
  (git-ignored; format documented at the top of the generator). They use `openAll: false`: only the main branches
  show on load, a share link opens just its own path, and a closed category's badge counts its verbs. Cards with
  more than 24 forms get the wide four-column `.many` layout.
- The engine in `assets/` is generalised from `index.html`. **`index.html` keeps its own inline copy
  on purpose**, so its `#nX` links never change; don't move it onto the shared engine without a
  redirect map from old IDs.
- New nodes need an explicit, unique `id` (Latin slug). Share links are `#id` or `#id.2` (third form).
  The engine throws on a missing or duplicate id. Never rename a published id.
- Extra node fields: `d` (definition, shown in the path panel; nodes with one get a small dot),
  `note` (a line under a forms card) and `tag` ('in' | 'out' | 'used' | 'unused': يدخل/لا يدخل في علم
  الصرف، مستعمل، مهمل; 'unused' nodes are dark, as in the PDF). In `t`, forms and notes, `[x]` colours x
  teal (added letter) and `{x}` orange (حرف الإلحاق), copying the PDF's colours; a doubled letter with
  shadda can't be half-coloured, so those stay plain. Tables and «تفصيلات» go in `<section class="extra">` under the tree.
- Transcription: from page crops at 220–240 dpi, letter for letter, keeping the PDF's own (often
  partial) diacritics; no sukun added in tables. Doubts for the professor go in `docs-index.md`.
- Test over HTTP (`python3 -m http.server` on a free port), not `file://`: iframes and fetches fail there.

## Content (the tree)

The data lives in the `DATA` object in the script (with `CAT4` for the large branch). Helpers:
`L(title, forms?, cols?)` creates a leaf, optionally a card of verb forms laid out in `cols`
columns; `G(title, kids)` creates a group. `'|'` (SEP) inside a forms list draws a divider (the
PDF has an orange bar there).

The six branches under «تصنيف الأفعال»:
1. من حيث الجمود والتصرف: جامد / متصرف (ناقص التصرف، تام التصرف)
2. من حيث المضارعة والطلب: ماضٍ، مضارع، طلب
3. من حيث الصحة والاعتلال: صحيح (مضعَّف: ثلاثي، رباعي / مهموز / سالم) و معتل (غير لفيف: مثال،
   أجوف، ناقص / لفيف: مقرون، مفروق)
4. من حيث التجرد والزيادة: مجرد (ثلاثي: ستة أبواب / رباعي: أصلي + ملحق به) و مزيد (ثلاثي: بحرف،
   بحرفين، بثلاثة أحرف / رباعي: بحرف واحد، بحرفين؛ each with أصلي + ملحق به)
5. من حيث التعدي واللزوم: ما يوصف بالتعدي أو اللزوم (لازم / متعدٍّ: إلى مفعول واحد، إلى مفعولين
   [ليس أصلهما المبتدأ والخبر، أصلهما المبتدأ والخبر]، إلى ثلاثة) و ما لا يوصف بالتعدي ولا اللزوم
6. من حيث البناء للفاعل والبناء لغيره: مبنيٌّ للفاعل، مبنيٌّ لغير الفاعل

Content notes:
- The form lists were transcribed from the PDF image (its text layer is garbled) and checked
  against 500-dpi crops. Sukun marks were added for clarity; the PDF omits most of them.
- The PDF itself repeats forms: in مجرد رباعي ملحق به, فَعْنَلَ and فَعْلَلَ each appear twice; in
  مزيد رباعي بحرف واحد ملحق به, تَفَعْلَلَ appears twice. They are kept as printed. These are probably
  distinct forms that lost their distinguishing marks (e.g. فَعْلَلَ as in جَلْبَبَ). **Do not "fix"
  these without the owner or professor confirming the intended forms.**
- افْعَنْلَأَ: an earlier version wrongly had tanween; this was fixed.
- Node IDs (`n0`, `n1`, …) are assigned in build order and used in share links (`#n36-1` =
  node 36, form index 1). **Inserting or reordering nodes changes the IDs and breaks shared
  links.** If the data must change, consider stable explicit IDs and keep the old ones working.

## Site-wide UI (20 Dec 2026)

- **Bottom bar** (`.pagenav`): one bar on every tree page, السابق · الفهرس · التالي, in thumb reach on
  phones and floating centred from 900px up. The owner rejected thin top links, hub tabs (مشجرة العلم /
  الفهرس / تصنيف الأفعال) and a walk bar inside the path panel; keep just this bar. `_work/specs/navbar.py <repo>`
  writes it (lessons: prev/next pages; `sarf.html`, `index.html`: no pages; `docs/index.html`: no bar) and
  adds the embed snippet to `<head>`; `mkpage.py` / `mkexercise.py` call it.
- **Walk** (`_work/specs/walk_snippet.js`, copied into `assets/tree.js` and `index.html` by
  `_work/specs/walk_sync.py <repo>`): the engine turns the bar's السابق / التالي into buttons that step through
  every node in build order (`all[]`, depth first); before any selection التالي reads «ابدأ». At the tree's
  ends they become links to the lesson page the bar was written with («الدرس السابق / التالي»). The bar is
  after the script in the page, so it is looked up lazily (`wkBar()`) and first drawn on DOMContentLoaded.
- **`index.html` has inline CSS**: the `deep` and `pagenav` blocks in `assets/tree.css` (between
  `/* ==== name: … ==== end name ==== */` markers) are copied into it by `_work/specs/navbar_css.py <repo>`,
  which also refreshes the byte-identical copy. Edit those blocks in `tree.css`, then run it.
- **Home page** (`docs/index.html`): two doors, «العلم كاملًا» (`../sarf.html#sarf`, the tree from its root)
  and «تصنيف الأفعال» (`../index.html`, its own page), then the lessons in course order as plain rows. The
  owner asked for no ticks, circles, progress or visit memory here.
- **Embed mode**: `?embed=1` hides the header and the bar (class `embed` on `<html>`, set in `<head>`).
- **Deep trees**: below the third level, phones indent ~10px; a forms card under 250px wide drops to one
  column (container query); chips wrap between words. Line height stays 2.
- **Layout audit**: `_work/specs/audit.js`, run with Chrome DevTools `evaluate_script` from any page of the
  local server: 20 pages × 7 widths (360–1366), all branches open; reports text outside its box, horizontal
  scroll and errors. It must print `clean`.
- **lm.edu.sa brand** (read from its stylesheet `/assets/styles-*.css`, 20 Dec 2026): light theme
  `--brand: oklch(52% .09 180)` ≈ `#127a6b`, `--accent-orange: oklch(72% .18 55)` ≈ `#f77f00`,
  `--brand-soft` ≈ `#d0ece5`, font IBM Plex Sans Arabic (already our fallback). Applied 20 Dec 2026 at the owner's
  request («do the best for the colors»): see the colour rule below.

## Features (current)

- Horizontal tree reading right to left (root on the right, children to the left). On screens up
  to 900px wide it becomes an indented vertical outline.
- On desktop the tree scales to fit the stage width (minimum 0.75), using a ResizeObserver.
- Every label node is the same size (152×56) and every forms card the same width (300px). The
  owner explicitly wants this equal, geometric look, even when the words differ in length.
- Click a node to open or close it. «وضع التركيز» (focus mode, on by default) closes siblings when
  a branch opens. Buttons: الفروع الستة, فتح الكل, طي الكل.
- Selecting a node or form highlights the whole path from the root in the accent colour,
  including the vertical spine segments (the `.hl` overlay spans built by `updateHL()`). The
  breadcrumb steps are clickable. It shows the branch count and the forms under the node, plus a
  «نسخ الرابط» button.
- Share links in the hash (`#nX` or `#nX-i`) open and select that node or form on load.
- Search ignores diacritics and normalises hamza forms, ى→ي and ة→ه. Non-matching nodes are
  dimmed. Enter and Shift+Enter (or the next/previous buttons) step through the results; Escape
  clears the search.
- Keyboard: ↑ ↓ move between visible nodes, ← opens or goes deeper, → closes or goes to the
  parent, Home/End, and `/` focuses search. The tree uses role=tree/treeitem with a roving
  tabindex.
- Closed nodes show a small badge with their number of children.

## Design decisions (from the owner's feedback; keep them)

- **RTL everywhere**: `<html lang="ar" dir="rtl">`; the title and the search box are right-aligned.
  The owner pointed out an early left-aligned header as a bug.
- **Light theme only**: the host website is light. Dark mode was deliberately removed.
- **Colours come from lm.edu.sa's own stylesheet** (20 Dec 2026): `--n3 #127a6b` is the site's
  `--brand`; `--n2 #006457` and `--n1 #004f44` (root darkest) step down at the same hue 180. The accent
  keeps the site's orange hue but deeper, `--accent #c15000` (white on it 4.76:1), with `--accent-ink
  #9e3f00` for orange text and `--line #e2aa7c` for connectors. The site's exact `#f77f00` fails AA
  under white text, so don't use it for anything that carries text. Every text pair passes AA; the
  values were derived in OKLCH and checked by script. `:root` in `assets/tree.css` and in `index.html`
  must stay in step.
- **Forms (verbs with full diacritics) must be large and fully visible**: chip font 22px with
  line-height 2. On phones there are fewer columns, and long entries (the six أبواب) get one per
  row. Never let the marks get clipped.
- **No source/credit lines on the page**: the owner asked to remove the eyebrow line «علم الصرف ·
  وثائق علم الصرف · الوثيقة ٧٦» and the footer «المصدر: …».
- **Connector geometry**: stubs, ticks and the spine share one centre line (`margin-top: -1px`,
  `calc(50% - 1px)`). The owner reported a visible step between «علم الصرف (الأفعال)» and «تصنيف
  الأفعال». Re-check the connectors after any change to node sizes or padding.
- **Fonts**: the owner prefers the Thmanyah font family for Arabic, but its licence forbids web
  embedding. It is named directly by family in the font stacks (`Thmanyah Sans` for
  UI, `Thmanyah Serif Display` for titles, `Thmanyah Serif Text` for the verb forms), so it shows
  wherever it is installed, falling back to IBM Plex Sans Arabic and Amiri (Reem Kufi was removed: the owner doesn't want it on titles). If lm.edu.sa
  holds a web licence and hosts the page, its own font URLs can be added with `@font-face`.
  **Never add Thmanyah font files to the repo.**
  Checked 20 Dec 2026: the fonts are installed on the owner's Mac (`~/Library/Fonts/thmanyah*.otf`) and
  Chrome there renders them. Visitors without them installed (phones, tablets, lm.edu.sa) see the
  fallback. The owner wants Thmanyah for everyone. Thmanyah's FAQ (ask.thmanyah.com, which refuses
  automated fetches) is reported to permit websites but forbid redistributing the files; self-hosting
  is not settled. Self-host only after Thmanyah (font@thmanyah.com) or the licence text confirms it.
  Firefox with strict tracking protection + fingerprinting protection hides installed fonts from all
  sites (even `local()`). Tested fix that keeps both protections on: in about:config set
  `privacy.fingerprintingProtection.overrides` = `-FontVisibilityBaseSystem,-FontVisibilityLangPack`.
- Printing was tried and removed: the tree split badly across six A4 pages. If it is needed
  again, design a dedicated print layout (e.g. one page per main branch) instead of scaling.

## Testing

No test suite. Verify in a real browser, for example with Python Playwright against
`file://…/index.html`:
- desktop at 1366 wide and phone at 390 wide: no horizontal page scroll on the phone
  (`scrollWidth` equals the viewport width), and no `pageerror`
- searching «افتعل» gives 1 result; «رباعي» gives 3
- clicking the افْتَعَلَ chip sets the hash to `#n36-1`; a fresh load of that hash selects it
- the keyboard path from the root (↓ ↓ ← ↓) lands on «جامد»

Take screenshots and actually look at the connectors and the path highlight.

## Git / deploy

- GitHub Pages serves `main` from the root; changes go live a minute or two after a push.
- The claude.ai commit `701b89f` never reached GitHub; its changes were committed locally as
  `7064b54` on 20 Dec 2026. Check `git log origin/main..main` for what still needs pushing, and push
  only when the owner says so.

## Working with the owner

- He usually writes in English, sometimes by voice dictation, and describes visual problems
  loosely. Ask which two boxes or which screen size when a bug report is vague.
- He reviews on laptop, tablet and phone. Every change must work at all three.
- For Arabic prose and linguistic content he wants eloquent classical Arabic, and verbatim,
  sourced quotation for any Quran or hadith text. Don't invent scholarly attributions.
- Before touching files outside this repo on his Mac, name the path and ask first.

## Ideas he may want next (not started)

- Exact brand colours and font from lm.edu.sa.
- Examples for each pattern (e.g. فَعَلَ يَفْعُلُ ← نَصَرَ يَنْصُرُ) or short explanations per
  node, written or confirmed by the professor, since none are in the PDF.
- Other documents from «وثائق علم الصرف» as further trees (the data model already supports this).
- An embeddable version (iframe-friendly, no page padding) for the website.

## Don't try next time

- 2026-12-20: Started `http.server` on a fixed port (8765) that was already taken, and the browser loaded another app's page. Pick a free port (bind to port 0) and `curl` the title before testing.
- 2026-12-20: Split page images into text lines with an absolute ink threshold; diacritics bridge the gaps, so neighbouring lines merged and some were skipped. Split at ink-density valleys (smoothed row density < 22% of the peak), and check that consecutive crops join up.
- 2026-12-20: Swept the course PDF page by page, building one page per وثيقة (docs 1–14, 53, …) and heading for all 77. The owner wants **one مشجرة العلم**: a single tree, «حاوية العلم», that holds the whole science (root علم الصرف, every branch in its one place) with moderate examples, not a 700-page transcription. Use the وثائق as sources for nodes; don't mirror them as pages. Exercises and long verb lists are not branches.
- 2026-12-20: The owner had the exercise page (doc 02) deleted, and the contents page's «قيد الإعداد» sections now point into `sarf.html`. Don't rebuild exercise pages or per-document pages for docs 15–77.
- 2026-12-20: Read a contact sheet right to left, as if it were Arabic, and cropped p. 349 for a passage on p. 348. ImageMagick `montage` lays tiles out left to right: tile 1 is top-left. Label the tiles (`montage -label %f`) before cropping.
- 2026-12-20: Checked a CSS change and saw old styles: Chrome served a cached `assets/tree.css` even with a `?t=` on the page URL. Reload the CSS file itself with `ignoreCache: true`, or query `getComputedStyle` to confirm the new rule applies.
