# Mail from the coast

Version 1 is preserved in Git at d56c5a58d8282f81151053361428933c53348410 and the original Sites version. This is a buildless static application. Serve dist/ as the root. The artwork uses only local fonts and original drawings. The beach is rendered by design/shore.cjs with @napi-rs/canvas. All three font licenses are alongside the fonts.

## Design references

- [Apple Mac mini](https://www.apple.com/mac-mini/) gives the object a leading role before the highlights. Fold uses a single lit paper sculpture. Its accent layer marks the middle of an illustrative request stack. [Express guide](https://expressjs.com/en/guide/using-middleware/) describes how middleware can pass control to the next handler. Actual request paths vary.
- [Gemini](https://deepmind.google/models/gemini/) distinguishes models by what a user can do with them. Signal uses an abstract waveform for speech tasks and a processor for local inference. Neither is measured output.
- [GitHub CLI](https://cli.github.com/) puts a command beside an example. [Linear](https://linear.app/changelog) places interface evidence near the change. Demo shows an explicitly illustrative rg match or actual top-level project filenames.
- [Bruno Simon](https://bruno-simon.com/) makes exploration reversible and offers motion controls. The coastal post office gives people a color remix, reusable headline slots and a return to the recommended direction. No artificial waiting or automatic publishing.
- [Excalidraw](https://github.com/excalidraw/excalidraw) describes hand-drawn diagrams. Paper uses a hand-rendered connector, note and pencil.

## Trust and testing

No runtime LLM, credentials, trackers or user code. One anonymous GitHub root listing and an optional README. Saved examples contain root names and short README selections from the linked projects. The five curated writing profiles require matching evidence. Other repositories use ranked sentences and per-topic writing prompts. The tree represents grouping, never a dependency graph. Users should verify text before publication.

Run node tests/studio.mjs with Node 24, jsdom 24, @napi-rs/canvas 1.2.1 and curl. This harness connects the actual form and handlers to GitHub via curl. DOM, fonts, clipboard and browser transport are simulated. Browser layout, browser CORS and OS downloads remain distinct checks.

## V3 · Bilingual launch kits

The previous release remains at 908401c82bc7102b5785af2248a6bd8577c33176. Serve dist/ directly. The interface language and output language can be selected independently. The editor retains per-language, per-platform, per-voice and per-headline drafts while the kit is open. Reloading clears memory. Download the ZIP to preserve the active drafts, notes, optional review stamps and PNG. The local fflate distribution and MIT license are in dist/vendor.

The editor matches a collection of multilingual stories against sets of README facts, then looks for task descriptions, nearby qualifiers with matching topics and suitable original passages. The fallback may ask for a one-sentence description. The words are written by rules, with no model or executable repository data. The supplied examples and cover diagrams are illustrations. Repository contents are used to map likely roles. Each expanded directory (up to two levels) requests public GitHub contents only on demand.

tests/repositories.txt lists 50 public repositories used in iterative development, including the three regression cases. For a repeatable run, put that list together with GitHub REST responses for each slug in a scratch directory as SLUG-contents.json and SLUG-readme.json. Run node tests/brief.mjs DIR repositories.txt and node tests/studio.mjs DIR. The latter still reads Flask subdirectories from GitHub. Fixtures and personal data are excluded from deployment. Assertions cover output structure, facts retained across tones, an approximate length budget, edit persistence, folder links, injection, errors, ZIP contents and preview equality. They cannot rate prose or guarantee correct interpretation of unseen READMEs. The original saved V2 notes above describe earlier behavior.

## V4 · Start with a draft

V3 is preserved at 03db8dbc40e5164317bd7090f3afaa19c447fcab. The input and result screens are separate. A retained session lets people return to a draft before committing to a new repository. The only browser storage is a small preferences record containing interface, output language, tone and reduced-motion preference. A private window can run without this record. No repository content or post text is persisted in localStorage.

The editorial desk chooses a news hook, a task and a question using corroborated README material. Avoid release dates and unsupported performance claims. The three Chinese-first destinations are a Juejin post with a practical exercise, a WeChat opening and a short Jike note. The other channels remain available. Each kit downloads the selected drafts in its current output language, a 1200 × 630 PNG and the review passport. The code map is explicitly a grouping by inferred role.

The expanded test list includes ten additional repositories sampled after the first 50. The samples were used to refine the rules, so the final scores describe regression coverage only. There are 81 cases per project: 6 Chinese or 3 English destinations × 3 voices × 3 headline options. The three weak briefs also exercise supplemental positioning. Run node tests/brief.mjs DIR repositories.txt and node tests/studio.mjs DIR as above. The terminal harness uses mock browser dialogs, clipboard, fonts, preferences, downloads and a real ZIP decoder. The browser is the authority for layout and interactions.

The 61st case, doocs/md, checks Chinese prose splitting, exclusion of donation appeals, WeChat formatting and Mermaid evidence. The editorial angle is based on product behavior, with no claim about a CLI release. Chromium also needs an explicit post-dialog test. Select a new headline, edit and copy the result, then switch back to the first version. Avoid starting a transform animation on the previously inert editor during dialog dismissal.

## V5 · Write from the evidence

Keep the opening short. Names, capabilities and practical benefits take priority over jokes. Editorial voices now emphasize a limitation, everyday use or a first step. The default length follows the channel. Short and detailed drafts stay independently editable, except that X and Jike always retain the short version. Optional long paragraphs are individually gated by additional source patterns. Thin descriptions never trigger length padding. No word-count floor is assumed.

Regression coverage uses 61 public repository snapshots and three length settings per previous case, including automatic mode. Test with node tests/brief.mjs DIR repositories.txt and node tests/studio.mjs DIR. The checks exercise formatting and evidence retention. Read real posts in both languages before assessing the writing.
