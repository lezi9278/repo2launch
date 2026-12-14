# Repo2Launch

Turn a public GitHub repository into editable launch posts, a 1200 × 630 cover and an interactive code map. No account or API key required.

[Try Repo2Launch](https://repo2launch-studio.yu-xun-5447.chatgpt.site/)

Paste a public repository URL or choose one of six saved examples. Edit the headline and body, check the source excerpts, then copy a post or download a ZIP with your selected drafts and cover. Nothing is posted automatically.

English supports X, Reddit and Product Hunt. Chinese adds 掘金, 微信公众号 and 即刻. Settings control language, voice, length and reduced motion. Detailed posts expand only when the evidence supports them. X and 即刻 stay short.

## Run locally

The app is static HTML, CSS and JavaScript. No install or build is required. From the repository root, use Python 3 to serve the files.

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open <http://127.0.0.1:8080/>. For hosting, serve the contents of `dist/` over HTTPS.

## Tests

Run the offline checks with Node.js 22.7+ or 24.

```sh
node tests/smoke.mjs
```

The optional regression scripts use public GitHub REST snapshots. Store `<repo>-contents.json`, `<repo>-readme.json` and a list of `owner/repo` names in a separate fixture directory. Pass the directory and list filename to `node tests/brief.mjs`. The integration harness in `tests/studio.mjs` also needs jsdom 24, @napi-rs/canvas, curl and a network connection for directory requests. No test fixtures or credentials are required to run the website.

## Scope and privacy

- The browser reads up to 64 KiB of the public README and up to 1,000 root entries from GitHub. Opening a folder requests its public contents on demand. Anonymous requests may be rate-limited.
- Local editorial rules use matching passages to suggest claims and draft examples. No hosted language model is involved. Review before posting. The code map infers groups from names and does not establish runtime dependencies.
- Repository code is never executed. Preferences are saved in browser storage. Draft edits stay in memory until a reload or a new project replaces them.

## Included materials

The coastline artwork can be regenerated with `design/shore.cjs` and @napi-rs/canvas. The exported artwork is included. The font licenses for DM Sans, Fraunces and IBM Plex Mono are in `dist/fonts/`. The fflate license is in `dist/vendor/`.

Saved examples include short public README excerpts and directory names from [Prettier](https://github.com/prettier/prettier), [Express](https://github.com/expressjs/express), [Whisper](https://github.com/openai/whisper), [ripgrep](https://github.com/BurntSushi/ripgrep), [Excalidraw](https://github.com/excalidraw/excalidraw) and [llama.cpp](https://github.com/ggml-org/llama.cpp). Their respective authors retain their rights.

No additional license is granted for the project by this snapshot.
